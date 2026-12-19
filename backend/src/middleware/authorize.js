import { ERROR_MESSAGES, createHttpError } from "../utils/http-error.js";

/**
 * Получает нормализованный идентификатор роли пользователя.
 *
 * @param {object} user - Пользователь из запроса.
 * @returns {string | null} Идентификатор роли в верхнем регистре.
 */
const getUserRole = (user) => {
  const role =
    typeof user?.role === "string"
      ? user.role
      : (user?.role?.key ?? user?.roleId?.key);

  return typeof role === "string" ? role.toUpperCase() : null;
};

/**
 * Проверяет наличие у пользователя одной из разрешённых ролей.
 *
 * @param {string[]} allowedRoles - Список разрешённых ролей.
 * @returns {import('express').RequestHandler} Middleware проверки доступа.
 */
export const authorize = (allowedRoles) => {
  const normalizedAllowedRoles = Array.isArray(allowedRoles)
    ? allowedRoles
        .filter((role) => typeof role === "string")
        .map((role) => role.toUpperCase())
    : [];

  return (req, _res, next) => {
    const userRole = getUserRole(req.user);

    if (!userRole || !normalizedAllowedRoles.includes(userRole)) {
      return next(createHttpError(403, ERROR_MESSAGES.FORBIDDEN));
    }

    return next();
  };
};
