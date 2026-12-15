import { validateRequired } from '../../../shared/lib';

const REGISTRATION_PATTERNS = Object.freeze({
  login: /^[a-zA-Z0-9._-]{3,24}$/,
  email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
  password: /^(?=.*[A-Za-zА-Яа-яЁё])(?=.*\d).{8,}$/,
});

/**
 * Проверяет регистрационные данные до перехода к созданию PIN.
 *
 * Login и Email нормализуются удалением крайних пробелов.
 * Password и Confirm Password сохраняют исходное значение.
 *
 * @param {Object} [values={}] - Введённые регистрационные данные.
 * @returns {Object} Объект ошибок, индексированный именами полей.
 */
export function validateRegistration(values = {}) {
  const errors = {};

  const login = typeof values.login === 'string' ? values.login.trim() : '';

  const email = typeof values.email === 'string' ? values.email.trim() : '';

  const password = typeof values.password === 'string' ? values.password : '';

  const confirmPassword = typeof values.confirmPassword === 'string' ? values.confirmPassword : '';

  if (!validateRequired(login)) {
    errors.login = 'registration.validation.loginRequired';
  } else if (!REGISTRATION_PATTERNS.login.test(login)) {
    errors.login = 'registration.validation.loginFormat';
  }

  if (!validateRequired(email)) {
    errors.email = 'registration.validation.emailRequired';
  } else if (!REGISTRATION_PATTERNS.email.test(email)) {
    errors.email = 'registration.validation.emailFormat';
  }

  if (!validateRequired(password)) {
    errors.password = 'registration.validation.passwordRequired';
  } else if (!REGISTRATION_PATTERNS.password.test(password)) {
    errors.password = 'registration.validation.passwordFormat';
  }

  if (!validateRequired(confirmPassword)) {
    errors.confirmPassword = 'registration.validation.confirmPasswordRequired';
  } else if (password !== confirmPassword) {
    errors.confirmPassword = 'registration.validation.passwordMismatch';
  }

  return errors;
}
