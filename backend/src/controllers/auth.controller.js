import {
  startRegistration,
  setRegistrationPin,
  completeRegistration,
  loginWithPin,
} from '../services/auth.service.js';

import {
  recordFailedPinLogin,
  resetPinLoginRateLimit,
} from '../services/pin-login-rate-limit.service.js';

import { ERROR_MESSAGES, createHttpError } from '../utils/http-error.js';

/**
 * Создаёт незавершённую регистрацию.
 *
 * Registration Token возвращается в теле ответа только один раз.
 */
export const startRegistrationController = async (req, res, next) => {
  try {
    const result = await startRegistration(req.body);

    return res.status(201).json(result);
  } catch (error) {
    return next(error);
  }
};

/**
 * Устанавливает PIN регистрации.
 *
 * Registration Token передаётся через X-Registration-Token.
 */
export const setRegistrationPinController = async (req, res, next) => {
  try {
    const result = await setRegistrationPin({
      registrationId: req.params.id,
      registrationToken: req.get('X-Registration-Token'),
      pin: req.body.pin,
    });

    return res.status(200).json(result);
  } catch (error) {
    return next(error);
  }
};

/**
 * Подтверждает PIN, активирует пользователя и создаёт Session.
 *
 * Возвращаемый token — Bearer JWT.
 */
export const completeRegistrationController = async (req, res, next) => {
  try {
    const result = await completeRegistration({
      registrationId: req.params.id,
      registrationToken: req.get('X-Registration-Token'),
      pin: req.body.pin,
    });

    return res.status(201).json(result);
  } catch (error) {
    return next(error);
  }
};

/**
 * Выполняет вход по PIN.
 *
 * Неудачная попытка учитывается только при ожидаемой ошибке
 * неверных учётных данных. Ошибки инфраструктуры не затрагивают счётчик.
 */
export const loginWithPinController = async (req, res, next) => {
  try {
    const result = await loginWithPin({
      pin: req.body.pin,
    });

    await resetPinLoginRateLimit(req.ip);

    return res.status(200).json(result);
  } catch (error) {
    const isInvalidPin = error.statusCode === 401 && error.message === ERROR_MESSAGES.AUTH_REQUIRED;

    if (!isInvalidPin) {
      return next(error);
    }

    try {
      const { lockedUntil } = await recordFailedPinLogin(req.ip);

      if (lockedUntil) {
        const retryAfterSeconds = Math.max(
          1,
          Math.ceil((lockedUntil.getTime() - Date.now()) / 1000),
        );

        res.set('Retry-After', String(retryAfterSeconds));

        return next(createHttpError(429, ERROR_MESSAGES.PIN_LOGIN_RATE_LIMITED));
      }
    } catch (rateLimitError) {
      return next(rateLimitError);
    }

    return next(error);
  }
};

/**
 * Возвращает публичные данные авторизованного пользователя.
 */
export const getCurrentSession = (req, res) => {
  const { id, login, email, role, preferences, createdAt } = req.user;

  return res.status(200).json({
    user: {
      id,
      login,
      email,
      role,
      preferences,
      createdAt,
    },
  });
};
