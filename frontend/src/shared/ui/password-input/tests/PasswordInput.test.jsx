import { useState } from 'react';

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';

import { i18n } from '../../../i18n';

import { PasswordInput } from '../ui/PasswordInput';

beforeEach(async () => {
  await i18n.changeLanguage('en');
});

function ControlledPasswordInput(props) {
  const [value, setValue] = useState('');

  return <PasswordInput {...props} value={value} onChange={setValue} />;
}

describe('PasswordInput', () => {
  it('renders password input with default type', () => {
    render(<ControlledPasswordInput />);

    expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'password');
  });

  it('changes input type when visibility button is clicked', async () => {
    const user = userEvent.setup();

    render(<ControlledPasswordInput />);

    await user.click(screen.getByRole('button', { name: 'Show password' }));

    expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'text');

    await user.click(screen.getByRole('button', { name: 'Hide password' }));

    expect(screen.getByLabelText('Password')).toHaveAttribute('type', 'password');
  });

  it('passes entered value to controlled input', async () => {
    const user = userEvent.setup();

    render(<ControlledPasswordInput />);

    await user.type(screen.getByLabelText('Password'), 'secret123');

    expect(screen.getByLabelText('Password')).toHaveValue('secret123');
  });

  it('renders error message and invalid state', () => {
    render(<ControlledPasswordInput status="error" errorMessage="Password is required" />);

    expect(screen.getByRole('alert')).toHaveTextContent('Password is required');
    expect(screen.getByLabelText('Password')).toHaveAttribute('aria-invalid', 'true');
  });

  it('disables input and visibility button', () => {
    render(<ControlledPasswordInput disabled />);

    expect(screen.getByLabelText('Password')).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Show password' })).toBeDisabled();
  });

  it('uses custom input attributes', () => {
    render(
      <ControlledPasswordInput
        id="registration-password"
        name="password"
        placeholder="Enter password"
        autoComplete="new-password"
        ariaLabel="Registration password"
        autoFocus
      />,
    );

    const input = screen.getByLabelText('Registration password');

    expect(input).toHaveAttribute('id', 'registration-password');
    expect(input).toHaveAttribute('name', 'password');
    expect(input).toHaveAttribute('placeholder', 'Enter password');
    expect(input).toHaveAttribute('autocomplete', 'new-password');
    expect(input).toHaveFocus();
  });
});
