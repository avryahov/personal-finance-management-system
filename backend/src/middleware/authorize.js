import { ERROR_MESSAGES, createHttpError } from '../utils/http-error.js';

/**
 * Получает роль пользователя из актуальной модели User.
 *
 * @param {object} user
 * @returns {string | null}
 */
const getUserRole = (user) => {
  if (typeof user?.role !== 'string') {
    return null;
  }

  return user.role.toUpperCase();
};

/**
 * Проверяет наличие у пользователя одной из разрешённых ролей.
 *
 * @param {string[]} allowedRoles
 * @returns {import('express').RequestHandler}
 */
export const authorize = (allowedRoles) => {
  const normalizedAllowedRoles = Array.isArray(allowedRoles)
    ? allowedRoles.filter((role) => typeof role === 'string').map((role) => role.toUpperCase())
    : [];

  return (req, _res, next) => {
    const userRole = getUserRole(req.user);

    if (!userRole || !normalizedAllowedRoles.includes(userRole)) {
      return next(createHttpError(403, ERROR_MESSAGES.FORBIDDEN));
    }

    return next();
  };
};
