import mongoose from 'mongoose';

import { ERROR_MESSAGES, createHttpError } from '../utils/http-error.js';

const ALLOWED_ROLES = new Set(['ADMIN', 'USER']);

export const validateUserIdParam = (req, _res, next) => {
  if (!mongoose.isObjectIdOrHexString(req.params?.id)) {
    return next(createHttpError(400, ERROR_MESSAGES.USER_ID_INVALID));
  }

  return next();
};

export const validateUserRoleBody = (req, _res, next) => {
  const role = typeof req.body?.role === 'string' ? req.body.role.trim().toUpperCase() : '';

  if (!ALLOWED_ROLES.has(role)) {
    return next(createHttpError(400, ERROR_MESSAGES.USER_ROLE_INVALID));
  }

  req.body.role = role;

  return next();
};
