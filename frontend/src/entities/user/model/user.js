/**
 * Роль пользователя приложения.
 *
 * @typedef {'ADMIN' | 'USER'} UserRole
 */

/**
 * Пользовательские настройки.
 *
 * @typedef {Object} UserPreferences
 * @property {string} theme
 */

/**
 * Публичная модель пользователя приложения.
 *
 * Не содержит пароль, PIN, хеши, токены сессии
 * и внутренние данные безопасности.
 *
 * @typedef {Object} User
 * @property {string} id
 * @property {string} login
 * @property {string} email
 * @property {UserRole} role
 * @property {UserPreferences} preferences
 * @property {string} createdAt
 * @property {string} updatedAt
 */

/**
 * Роли, используемые приложением.
 */
export const USER_ROLES = Object.freeze({
  ADMIN: 'ADMIN',
  USER: 'USER',
});
