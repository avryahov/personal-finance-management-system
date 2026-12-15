import { describe, expect, it } from 'vitest';

import { validateRegistration } from '../model/registration-validation';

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

  it('requires login', () => {
    const errors = validateRegistration({
      ...validValues,
      login: '',
    });

    expect(errors.login).toBe('registration.validation.loginRequired');
  });

  it('rejects login with unsupported format', () => {
    const errors = validateRegistration({
      ...validValues,
      login: 'alex ander',
    });

    expect(errors.login).toBe('registration.validation.loginFormat');
  });

  it('requires email', () => {
    const errors = validateRegistration({
      ...validValues,
      email: '',
    });

    expect(errors.email).toBe('registration.validation.emailRequired');
  });

  it('rejects invalid email', () => {
    const errors = validateRegistration({
      ...validValues,
      email: 'invalid-email',
    });

    expect(errors.email).toBe('registration.validation.emailFormat');
  });

  it('requires password', () => {
    const errors = validateRegistration({
      ...validValues,
      password: '',
      confirmPassword: '',
    });

    expect(errors.password).toBe('registration.validation.passwordRequired');
  });

  it('rejects password that does not meet the current format constraints', () => {
    const errors = validateRegistration({
      ...validValues,
      password: 'password',
      confirmPassword: 'password',
    });

    expect(errors.password).toBe('registration.validation.passwordFormat');
  });

  it('rejects passwords that do not match', () => {
    const errors = validateRegistration({
      ...validValues,
      confirmPassword: 'Different123',
    });

    expect(errors.confirmPassword).toBe('registration.validation.passwordMismatch');
  });

  it('requires password confirmation', () => {
    const errors = validateRegistration({
      ...validValues,
      confirmPassword: '',
    });

    expect(errors.confirmPassword).toBe('registration.validation.confirmPasswordRequired');
  });

  it('trims leading and trailing spaces around login and email', () => {
    const errors = validateRegistration({
      ...validValues,
      login: '  alexander_01  ',
      email: '  alex@example.com  ',
    });

    expect(errors).toEqual({});
  });
});
