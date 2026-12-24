import { getPinLoginRateLimit } from '../services/pin-login-rate-limit.service.js';

import { ERROR_MESSAGES, createHttpError } from '../utils/http-error.js';

/**
 * Проверяет, не заблокирован ли IP для PIN-входа.
 *
 * @param {import('express').Request} req
 * @param {import('express').Response} res
 * @param {import('express').NextFunction} next
 * @returns {Promise<void>}
 */
export const checkPinLoginRateLimit = async (req, res, next) => {
  try {
    if (!req.ip) {
      throw new Error('Unable to determine client IP address');
    }

    const { lockedUntil } = await getPinLoginRateLimit(req.ip);

    if (lockedUntil) {
      const retryAfterSeconds = Math.max(1, Math.ceil((lockedUntil.getTime() - Date.now()) / 1000));

      res.set('Retry-After', String(retryAfterSeconds));

      throw createHttpError(429, ERROR_MESSAGES.PIN_LOGIN_RATE_LIMITED);
    }

    return next();
  } catch (error) {
    return next(error);
  }
};
