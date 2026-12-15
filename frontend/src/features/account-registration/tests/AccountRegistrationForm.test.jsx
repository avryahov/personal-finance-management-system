import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { i18n } from '../../../shared/i18n';

import { AccountRegistrationForm } from '../ui/AccountRegistrationForm';

beforeEach(async () => {
  await i18n.changeLanguage('ru');
});

function fillValidForm() {
  fireEvent.change(screen.getByLabelText('Логин'), {
    target: { value: 'alexander_01' },
  });

  fireEvent.change(screen.getByLabelText('Электронная почта'), {
    target: { value: 'alex@example.com' },
  });

  fireEvent.change(screen.getByLabelText('Пароль'), {
    target: { value: 'Password123' },
  });

  fireEvent.change(screen.getByLabelText('Повторите пароль'), {
    target: { value: 'Password123' },
  });
}

describe('AccountRegistrationForm', () => {
  it('renders all registration fields in Russian', () => {
    render(<AccountRegistrationForm onSubmit={vi.fn()} />);

    expect(screen.getByLabelText('Логин')).toBeInTheDocument();
    expect(screen.getByLabelText('Электронная почта')).toBeInTheDocument();
    expect(screen.getByLabelText('Пароль')).toBeInTheDocument();
    expect(screen.getByLabelText('Повторите пароль')).toBeInTheDocument();

    expect(screen.getByRole('button', { name: /Продолжить/ })).toBeInTheDocument();
  });

  it('shows localized validation errors and does not submit invalid data', async () => {
    const onSubmit = vi.fn();

    render(<AccountRegistrationForm onSubmit={onSubmit} />);

    fireEvent.click(screen.getByRole('button', { name: /Продолжить/ }));

    expect(await screen.findByText('Введите логин.')).toBeInTheDocument();
    expect(screen.getByText('Введите адрес электронной почты.')).toBeInTheDocument();
    expect(screen.getByText('Введите пароль.')).toBeInTheDocument();
    expect(screen.getByText('Повторите пароль.')).toBeInTheDocument();

    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('submits normalized registration data without confirmation password', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);

    render(<AccountRegistrationForm onSubmit={onSubmit} />);

    fillValidForm();

    fireEvent.click(screen.getByRole('button', { name: /Продолжить/ }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith({
        login: 'alexander_01',
        email: 'alex@example.com',
        password: 'Password123',
      });
    });

    expect(onSubmit.mock.calls[0][0]).not.toHaveProperty('confirmPassword');
  });

  it('preserves form values when submission fails', async () => {
    const onSubmit = vi.fn().mockRejectedValue(new Error('Network error'));

    render(<AccountRegistrationForm onSubmit={onSubmit} />);

    fillValidForm();

    fireEvent.click(screen.getByRole('button', { name: /Продолжить/ }));

    expect(
      await screen.findByText('Не удалось отправить данные. Попробуйте ещё раз.'),
    ).toBeInTheDocument();

    expect(screen.getByLabelText('Логин')).toHaveValue('alexander_01');
    expect(screen.getByLabelText('Электронная почта')).toHaveValue('alex@example.com');
  });

  it('calls onLogin when the login link is clicked', () => {
    const onLogin = vi.fn();

    render(<AccountRegistrationForm onSubmit={vi.fn()} onLogin={onLogin} />);

    fireEvent.click(screen.getByRole('button', { name: 'Войти' }));

    expect(onLogin).toHaveBeenCalledOnce();
  });
});
