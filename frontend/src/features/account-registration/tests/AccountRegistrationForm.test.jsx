import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { AccountRegistrationForm } from '../ui/AccountRegistrationForm';

function fillValidForm() {
  fireEvent.change(screen.getByLabelText('Login'), {
    target: { value: 'alexander_01' },
  });

  fireEvent.change(screen.getByLabelText('Email'), {
    target: { value: 'alex@example.com' },
  });

  fireEvent.change(screen.getByLabelText('Password'), {
    target: { value: 'Password123' },
  });

  fireEvent.change(screen.getByLabelText('Confirm Password'), {
    target: { value: 'Password123' },
  });
}

describe('AccountRegistrationForm', () => {
  it('renders all registration fields', () => {
    render(<AccountRegistrationForm onSubmit={vi.fn()} />);

    expect(screen.getByLabelText('Login')).toBeInTheDocument();
    expect(screen.getByLabelText('Email')).toBeInTheDocument();
    expect(screen.getByLabelText('Password')).toBeInTheDocument();
    expect(screen.getByLabelText('Confirm Password')).toBeInTheDocument();

    expect(screen.getByRole('button', { name: /Продолжить/ })).toBeInTheDocument();
  });

  it('shows validation errors and does not submit invalid data', async () => {
    const onSubmit = vi.fn();

    render(<AccountRegistrationForm onSubmit={onSubmit} />);

    fireEvent.click(screen.getByRole('button', { name: /Продолжить/ }));

    expect(await screen.findByText(/Логин: 3–24 символа/)).toBeInTheDocument();
    expect(screen.getByText('Введите корректный Email.')).toBeInTheDocument();
    expect(screen.getByText('Минимум 8 символов, включая букву и цифру.')).toBeInTheDocument();
    expect(screen.getByText('Пароли не совпадают.')).toBeInTheDocument();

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

    expect(screen.getByLabelText('Login')).toHaveValue('alexander_01');
    expect(screen.getByLabelText('Email')).toHaveValue('alex@example.com');
  });

  it('calls onLogin when the login link is clicked', () => {
    const onLogin = vi.fn();

    render(<AccountRegistrationForm onSubmit={vi.fn()} onLogin={onLogin} />);

    fireEvent.click(screen.getByRole('button', { name: 'Войти' }));

    expect(onLogin).toHaveBeenCalledOnce();
  });
});
