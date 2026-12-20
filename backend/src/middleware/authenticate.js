import mongoose from 'mongoose';

import User from '../models/user.model.js';

import { findActiveSession, refreshSessionActivity } from '../services/session.service.js';

import { ERROR_MESSAGES, createHttpError } from '../utils/http-error.js';

import { verifyToken } from '../utils/token.js';

/**
 * Проверяет JWT, серверную сессию и активность пользователя.
 *
 * Не обновляет время последней активности.
 * Проверка авторизации не должна автоматически продлевать Session.
 *
 * @param {import('express').Request} req
 * @param {import('express').Response} _res
 * @param {import('express').NextFunction} next
 * @returns {Promise<void>}
 */
export const authenticate = async (req, _res, next) => {
  try {
    const authorizationHeader = req.headers.authorization || '';

    const [scheme, token, ...extraParts] = authorizationHeader.trim().split(/\s+/);

    if (scheme !== 'Bearer' || !token || extraParts.length > 0) {
      throw createHttpError(401, ERROR_MESSAGES.AUTH_REQUIRED);
    }

    const payload = verifyToken(token);

    if (
      !payload ||
      typeof payload !== 'object' ||
      !mongoose.isObjectIdOrHexString(payload.userId) ||
      !mongoose.isObjectIdOrHexString(payload.sessionId)
    ) {
      throw createHttpError(401, ERROR_MESSAGES.AUTH_REQUIRED);
    }

    const session = await findActiveSession({
      sessionId: payload.sessionId,
      token,
    });

    if (!session || session.userId.toString() !== payload.userId) {
      throw createHttpError(401, ERROR_MESSAGES.AUTH_REQUIRED);
    }

    const user = await User.findOne({
      _id: payload.userId,
      status: 'ACTIVE',
    });

    if (!user) {
      throw createHttpError(401, ERROR_MESSAGES.AUTH_REQUIRED);
    }

    req.user = user;
    req.sessionId = session.id;

    return next();
  } catch (error) {
    return next(error);
  }
};

/**
 * Обновляет время пользовательской активности текущей Session.
 *
 * Middleware должен подключаться отдельно от authenticate
 * и только к запросам, которые действительно представляют
 * пользовательскую активность.
 *
 * Не подключать автоматически ко всем защищённым маршрутам.
 *
 * @param {import('express').Request} req
 * @param {import('express').Response} _res
 * @param {import('express').NextFunction} next
 * @returns {Promise<void>}
 */
export const trackSessionActivity = async (req, _res, next) => {
  try {
    if (!req.sessionId) {
      throw createHttpError(401, ERROR_MESSAGES.AUTH_REQUIRED);
    }

    const sessionRefreshed = await refreshSessionActivity(req.sessionId);

    if (!sessionRefreshed) {
      throw createHttpError(401, ERROR_MESSAGES.AUTH_REQUIRED);
    }

    return next();
  } catch (error) {
    return next(error);
  }
};
