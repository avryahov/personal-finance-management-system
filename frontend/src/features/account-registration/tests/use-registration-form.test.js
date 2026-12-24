import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { useRegistrationForm } from '../hooks/use-registration-form';

const validAccount = {
  login: 'alexander_01',
  email: 'alex@example.com',
  password: 'Password123',
  confirmPassword: 'Password123',
};

function fillAccount(result) {
  Object.entries(validAccount).forEach(([name, value]) => {
    act(() => {
      result.current.updateField(name, value);
    });
  });
}

async function completeAccountStep(result) {
  await act(async () => {
    await result.current.handleSubmit({ preventDefault: vi.fn() });
  });
}

async function completePinStep(result, pin = '0123') {
  act(() => {
    result.current.updatePin('pin', pin);
  });

  await act(async () => {
    await result.current.handleSubmit({ preventDefault: vi.fn() });
  });
}

async function completePinConfirmation(result, pin = '0123') {
  act(() => {
    result.current.updatePin('confirmPin', pin);
  });

  await act(async () => {
    await result.current.handleSubmit({ preventDefault: vi.fn() });
  });
}

describe('useRegistrationForm', () => {
  it('starts on the account details step', () => {
    const { result } = renderHook(() => useRegistrationForm());

    expect(result.current.step).toBe(1);
  });

  it('does not continue when account data is invalid', async () => {
    const { result } = renderHook(() => useRegistrationForm());

    await completeAccountStep(result);

    expect(result.current.step).toBe(1);
    expect(result.current.errors).toHaveProperty('login');
  });

  it('moves to PIN creation after valid account details', async () => {
    const { result } = renderHook(() => useRegistrationForm());

    fillAccount(result);
    await completeAccountStep(result);

    expect(result.current.step).toBe(2);
    expect(result.current.values.login).toBe('alexander_01');
  });

  it('moves to PIN confirmation after a valid PIN', async () => {
    const { result } = renderHook(() => useRegistrationForm());

    fillAccount(result);
    await completeAccountStep(result);
    await completePinStep(result);

    expect(result.current.step).toBe(3);
  });

  it('returns to the previous step without losing account data', async () => {
    const { result } = renderHook(() => useRegistrationForm());

    fillAccount(result);
    await completeAccountStep(result);

    act(() => {
      result.current.handleBack();
    });

    expect(result.current.step).toBe(1);
    expect(result.current.values.login).toBe('alexander_01');
  });

  it('clears confirmation PIN after a mismatch', async () => {
    const { result } = renderHook(() => useRegistrationForm());

    fillAccount(result);
    await completeAccountStep(result);
    await completePinStep(result);

    act(() => {
      result.current.updatePin('confirmPin', '0124');
    });

    expect(result.current.canContinue).toBe(true);

    await completePinConfirmation(result, '0124');

    expect(result.current.step).toBe(3);
    expect(result.current.values.confirmPin).toBe('');
    expect(result.current.pinError).toBe('registration.validation.pinMismatch');
  });

  it('submits the public registration payload after PIN confirmation', async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    const { result } = renderHook(() => useRegistrationForm({ onSubmit }));

    fillAccount(result);
    await completeAccountStep(result);
    await completePinStep(result);
    await completePinConfirmation(result);

    expect(onSubmit).toHaveBeenCalledWith({
      login: 'alexander_01',
      email: 'alex@example.com',
      password: 'Password123',
      pin: '0123',
    });

    expect(onSubmit.mock.calls[0][0]).not.toHaveProperty('confirmPassword');
    expect(onSubmit.mock.calls[0][0]).not.toHaveProperty('confirmPin');
  });

  it('keeps the user data when submission fails', async () => {
    const onSubmit = vi.fn().mockRejectedValue(new Error('Network error'));
    const { result } = renderHook(() => useRegistrationForm({ onSubmit }));

    fillAccount(result);
    await completeAccountStep(result);
    await completePinStep(result);
    await completePinConfirmation(result);

    expect(result.current.values.login).toBe('alexander_01');
    expect(result.current.values.pin).toBe('0123');
    expect(result.current.submitError).toBe('registration.submitError');
  });
});
