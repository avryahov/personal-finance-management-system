import { describe, expect, it } from 'vitest';

import { isValidPin, validatePinConfirmation } from '../helpers/pin-validation';

describe('isValidPin', () => {
  it('accepts exactly four digits', () => {
    expect(isValidPin('0123')).toBe(true);
  });

  it('preserves leading zeroes', () => {
    expect(isValidPin('0007')).toBe(true);
  });

  it('rejects fewer or more than four digits', () => {
    expect(isValidPin('123')).toBe(false);
    expect(isValidPin('12345')).toBe(false);
  });

  it('rejects non-numeric values', () => {
    expect(isValidPin('12a4')).toBe(false);
    expect(isValidPin('')).toBe(false);
  });
});

describe('validatePinConfirmation', () => {
  it('returns null when PIN values match', () => {
    expect(validatePinConfirmation('0123', '0123')).toBeNull();
  });

  it('returns required error for an incomplete PIN', () => {
    expect(validatePinConfirmation('0123', '123')).toBe('registration.validation.pinRequired');
  });

  it('returns mismatch error for different PIN values', () => {
    expect(validatePinConfirmation('0123', '0124')).toBe('registration.validation.pinMismatch');
  });
});
