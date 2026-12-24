import { fireEvent, render, screen, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { RegistrationForm } from '../ui/registration-form';

vi.mock('react-i18next', () => ({
  useTranslation: () => ({
    t: (key) => key,
  }),
}));

vi.mock('../../../../shared/ui/password-input', () => ({
  PasswordInput: ({ id, value, onChange, errorMessage, disabled }) => (
    <div>
      <input
        id={id}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={disabled}
      />
      {errorMessage && <span role="alert">{errorMessage}</span>}
    </div>
  ),
}));

vi.mock('../../../../shared/ui/pin-code-input', () => ({
  PinCodeInput: ({ value, onChange, errorMessage, disabled, ariaLabel }) => (
    <div>
      <input
        aria-label={ariaLabel}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        disabled={disabled}
      />
      {errorMessage && <span role="alert">{errorMessage}</span>}
    </div>
  ),
}));

describe('RegistrationForm', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders account details as the first screen', () => {
    render(<RegistrationForm onSubmit={vi.fn()} />);

    expect(
      screen.getByRole('heading', {
        name: 'registration.steps.accountDetails.title',
      }),
    ).toBeInTheDocument();

    expect(screen.getByLabelText('registration.fields.login')).toBeInTheDocument();
  });

  it('does not render PIN screens before account details are valid', () => {
    render(<RegistrationForm onSubmit={vi.fn()} />);

    fireEvent.click(
      screen.getByRole('button', {
        name: 'actions.continue',
      }),
    );

    expect(
      screen.getByRole('heading', {
        name: 'registration.steps.accountDetails.title',
      }),
    ).toBeInTheDocument();
  });

  it('renders the create PIN screen after valid account details', () => {
    render(<RegistrationForm onSubmit={vi.fn()} />);

    fireEvent.change(screen.getByLabelText('registration.fields.login'), {
      target: { value: 'alexander_01' },
    });

    fireEvent.change(screen.getByLabelText('registration.fields.email'), {
      target: { value: 'alex@example.com' },
    });

    fireEvent.change(screen.getByLabelText('registration.fields.password'), {
      target: { value: 'Password123' },
    });

    fireEvent.change(screen.getByLabelText('registration.fields.confirmPassword'), {
      target: { value: 'Password123' },
    });

    fireEvent.click(
      screen.getByRole('button', {
        name: 'actions.continue',
      }),
    );

    expect(
      screen.getByRole('heading', {
        name: 'registration.steps.createPin.title',
      }),
    ).toBeInTheDocument();
  });

  it('allows submitting a complete mismatched PIN and clears confirmation', () => {
    render(<RegistrationForm onSubmit={vi.fn()} />);

    fireEvent.change(screen.getByLabelText('registration.fields.login'), {
      target: { value: 'alexander_01' },
    });

    fireEvent.change(screen.getByLabelText('registration.fields.email'), {
      target: { value: 'alex@example.com' },
    });

    fireEvent.change(screen.getByLabelText('registration.fields.password'), {
      target: { value: 'Password123' },
    });

    fireEvent.change(screen.getByLabelText('registration.fields.confirmPassword'), {
      target: { value: 'Password123' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'actions.continue' }));

    const pinGroup = screen.getByRole('group', {
      name: 'registration.fields.pin',
    });

    within(pinGroup)
      .getAllByRole('textbox')
      .forEach((input, index) => {
        fireEvent.change(input, {
          target: { value: '0123'[index] },
        });
      });

    fireEvent.click(screen.getByRole('button', { name: 'actions.continue' }));

    const confirmationGroup = screen.getByRole('group', {
      name: 'registration.fields.confirmPin',
    });

    const confirmationInputs = within(confirmationGroup).getAllByRole('textbox');

    '0124'.split('').forEach((digit, index) => {
      fireEvent.change(confirmationInputs[index], {
        target: { value: digit },
      });
    });

    const registerButton = screen.getByRole('button', { name: 'actions.register' });

    expect(registerButton).toBeEnabled();

    fireEvent.click(registerButton);

    expect(screen.getByRole('alert')).toHaveTextContent('registration.validation.pinMismatch');
    expect(confirmationInputs.every((input) => input.value === '')).toBe(true);
    expect(
      screen.getByRole('heading', {
        name: 'registration.steps.confirmPin.title',
      }),
    ).toBeInTheDocument();
  });

  it('provides a login action on the first step', () => {
    const onLogin = vi.fn();

    render(<RegistrationForm onSubmit={vi.fn()} onLogin={onLogin} />);

    fireEvent.click(
      screen.getByRole('button', {
        name: 'registration.loginLink',
      }),
    );

    expect(onLogin).toHaveBeenCalledOnce();
  });
});
