/**
 * Правила проверки регистрационных данных.
 *
 * @type {Object<string, RegExp>}
 */
const REGISTRATION_PATTERNS = Object.freeze({
  login: /^[a-zA-Z0-9._-]{3,24}$/,
  email: /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/,
  password: /^(?=.*[A-Za-zА-Яа-яЁё])(?=.*\d).{8,}$/,
});

/**
 * Проверяет регистрационные данные пользователя.
 *
 * Login и Email предварительно очищаются от крайних пробелов.
 * Password проверяется без изменения исходного значения.
 *
 * @param {Object} values - Значения регистрационной формы.
 * @param {string} values.login - Логин пользователя.
 * @param {string} values.email - Электронная почта.
 * @param {string} values.password - Пароль.
 * @param {string} values.confirmPassword - Подтверждение пароля.
 * @returns {Object} Объект ошибок по соответствующим полям.
 */
export function validateRegistration(values) {
  const errors = {};

  const login = values.login.trim();
  const email = values.email.trim();
  const { password, confirmPassword } = values;

  if (!REGISTRATION_PATTERNS.login.test(login)) {
    errors.login = 'Логин: 3–24 символа, латиница, цифры, точка, дефис или подчёркивание.';
  }

  if (!REGISTRATION_PATTERNS.email.test(email)) {
    errors.email = 'Введите корректный Email.';
  }

  if (!REGISTRATION_PATTERNS.password.test(password)) {
    errors.password = 'Минимум 8 символов, включая букву и цифру.';
  }

  if (!confirmPassword || password !== confirmPassword) {
    errors.confirmPassword = 'Пароли не совпадают.';
  }

  return errors;
}
