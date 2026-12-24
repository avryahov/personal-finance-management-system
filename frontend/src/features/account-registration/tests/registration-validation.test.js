import { describe, expect, it } from 'vitest';

import { validateRegistration } from '../helpers/registration-validation';

const validValues = {
  login: 'alexander_01',
  email: 'alex@example.com',
  password: 'Password123',
  confirmPassword: 'Password123',
};

describe('validateRegistration', () => {
  it('accepts valid registration data', () => {
    expect(validateRegistration(validValues)).toEqual({});
  });

  it('trims login and email before validation', () => {
    expect(
      validateRegistration({
        ...validValues,
        login: '  alexander_01  ',
        email: '  alex@example.com  ',
      }),
    ).toEqual({});
  });

  it('rejects an empty login', () => {
    expect(
      validateRegistration({
        ...validValues,
        login: '',
      }),
    ).toHaveProperty('login', 'registration.validation.loginRequired');
  });

  it('rejects a login outside the allowed format', () => {
    expect(
      validateRegistration({
        ...validValues,
        login: 'ab',
      }),
    ).toHaveProperty('login', 'registration.validation.loginFormat');
  });

  it('rejects an invalid email', () => {
    expect(
      validateRegistration({
        ...validValues,
        email: 'invalid-email',
      }),
    ).toHaveProperty('email', 'registration.validation.emailFormat');
  });

  it('rejects a password without the required format', () => {
    expect(
      validateRegistration({
        ...validValues,
        password: 'password',
        confirmPassword: 'password',
      }),
    ).toHaveProperty('password', 'registration.validation.passwordFormat');
  });

  it('rejects an empty password confirmation', () => {
    expect(
      validateRegistration({
        ...validValues,
        confirmPassword: '',
      }),
    ).toHaveProperty('confirmPassword', 'registration.validation.confirmPasswordRequired');
  });

  it('rejects different passwords', () => {
    expect(
      validateRegistration({
        ...validValues,
        confirmPassword: 'Different123',
      }),
    ).toHaveProperty('confirmPassword', 'registration.validation.passwordMismatch');
  });
});
