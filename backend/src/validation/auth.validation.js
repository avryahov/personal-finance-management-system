import { ERROR_MESSAGES, createHttpError } from '../utils/http-error.js';

const LOGIN_PATTERN = /^[a-zA-Z0-9_]{3,30}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PASSWORD_PATTERN = /^[\w#%]{6,30}$/;
const PIN_PATTERN = /^\d{4}$/;

const hasExactKeys = (value, expectedKeys) => {
  if (value === null || typeof value !== 'object' || Array.isArray(value)) {
    return false;
  }

  const actualKeys = Object.keys(value);

  return (
    actualKeys.length === expectedKeys.length &&
    expectedKeys.every((key) => Object.prototype.hasOwnProperty.call(value, key))
  );
};

const validatePinBody = (req, _res, next) => {
  const body = req.body;

  if (!hasExactKeys(body, ['pin'])) {
    return next(createHttpError(400, ERROR_MESSAGES.REGISTRATION_BODY_INVALID));
  }

  if (typeof body.pin !== 'string' || !PIN_PATTERN.test(body.pin)) {
    return next(createHttpError(400, ERROR_MESSAGES.PIN_VALIDATION));
  }

  return next();
};

/**
 * Проверяет данные начала регистрации.
 */
export const validateStartRegistration = (req, _res, next) => {
  const body = req.body;

  if (!hasExactKeys(body, ['login', 'email', 'password'])) {
    return next(createHttpError(400, ERROR_MESSAGES.REGISTRATION_BODY_INVALID));
  }

  const { login, email, password } = body;

  if (typeof login !== 'string' || !LOGIN_PATTERN.test(login.trim())) {
    return next(createHttpError(400, ERROR_MESSAGES.LOGIN_VALIDATION));
  }

  if (typeof email !== 'string' || email.length > 254 || !EMAIL_PATTERN.test(email.trim())) {
    return next(createHttpError(400, ERROR_MESSAGES.EMAIL_VALIDATION));
  }

  if (typeof password !== 'string' || !PASSWORD_PATTERN.test(password)) {
    return next(createHttpError(400, ERROR_MESSAGES.PASSWORD_VALIDATION));
  }

  return next();
};

/**
 * Проверяет PIN для установки, подтверждения регистрации и входа.
 */
export const validateSetRegistrationPin = validatePinBody;
export const validateCompleteRegistration = validatePinBody;
export const validateLoginPin = validatePinBody;
