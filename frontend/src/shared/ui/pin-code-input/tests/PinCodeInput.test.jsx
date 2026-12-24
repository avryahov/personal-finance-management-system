import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { PinCodeInput } from '../ui/PinCodeInput';

function PinHarness({ onComplete }) {
  const [value, setValue] = useState('');

  return <PinCodeInput value={value} onChange={setValue} onComplete={onComplete} />;
}

describe('PinCodeInput', () => {
  it('renders four input cells', () => {
    render(<PinHarness />);

    expect(screen.getAllByRole('textbox')).toHaveLength(4);
  });

  it('accepts digits and calls onComplete', async () => {
    const user = userEvent.setup();
    const onComplete = vi.fn();

    render(<PinHarness onComplete={onComplete} />);

    const inputs = screen.getAllByRole('textbox');

    await user.type(inputs[0], '1234');

    expect(inputs.map((input) => input.value).join('')).toBe('1234');
    expect(onComplete).toHaveBeenCalledWith('1234');
  });

  it('supports leading zeros', async () => {
    const user = userEvent.setup();

    render(<PinHarness />);

    const inputs = screen.getAllByRole('textbox');

    await user.type(inputs[0], '0123');

    expect(inputs.map((input) => input.value).join('')).toBe('0123');
  });

  it('supports paste', async () => {
    const user = userEvent.setup();
    const onComplete = vi.fn();

    render(<PinHarness onComplete={onComplete} />);

    const inputs = screen.getAllByRole('textbox');

    await user.click(inputs[0]);
    await user.paste('1234');

    expect(onComplete).toHaveBeenCalledWith('1234');
  });

  it('supports disabled state', () => {
    render(<PinCodeInput value="" onChange={vi.fn()} disabled />);

    screen.getAllByRole('textbox').forEach((input) => {
      expect(input).toBeDisabled();
    });
  });

  it('renders error message', () => {
    render(<PinCodeInput value="" onChange={vi.fn()} status="error" errorMessage="Неверный PIN" />);

    expect(screen.getByRole('alert')).toHaveTextContent('Неверный PIN');
  });

  it('allows deleting a digit from a filled input', async () => {
    const user = userEvent.setup();

    render(<PinHarness />);

    const inputs = screen.getAllByRole('textbox');

    await user.type(inputs[0], '1234');

    await user.click(inputs[1]);
    await user.keyboard('{Backspace}');

    expect(inputs.map((input) => input.value).join('')).toBe('134');
  });
});
