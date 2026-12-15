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

  it('rejects login shorter than three characters', () => {
    const errors = validateRegistration({
      ...validValues,
      login: 'ab',
    });

    expect(errors.login).toBeTruthy();
  });

  it('rejects login containing unsupported characters', () => {
    const errors = validateRegistration({
      ...validValues,
      login: 'alex ander',
    });

    expect(errors.login).toBeTruthy();
  });

  it('rejects invalid email', () => {
    const errors = validateRegistration({
      ...validValues,
      email: 'invalid-email',
    });

    expect(errors.email).toBe('Введите корректный Email.');
  });

  it('requires password with at least eight characters, a letter and a digit', () => {
    const errors = validateRegistration({
      ...validValues,
      password: 'password',
      confirmPassword: 'password',
    });

    expect(errors.password).toBeTruthy();
  });

  it('rejects passwords that do not match', () => {
    const errors = validateRegistration({
      ...validValues,
      confirmPassword: 'Different123',
    });

    expect(errors.confirmPassword).toBe('Пароли не совпадают.');
  });

  it('rejects empty password confirmation', () => {
    const errors = validateRegistration({
      ...validValues,
      confirmPassword: '',
    });

    expect(errors.confirmPassword).toBeTruthy();
  });

  it('allows leading and trailing spaces around login and email', () => {
    const errors = validateRegistration({
      ...validValues,
      login: '  alexander_01  ',
      email: '  alex@example.com  ',
    });

    expect(errors).toEqual({});
  });
});
