import mongoose from "mongoose";
import User from "../models/user.model.js";
import { findActiveSession } from "../services/session.service.js";
import { ERROR_MESSAGES, createHttpError } from "../utils/http-error.js";
import { verifyToken } from "../utils/token.js";

/**
 * Проверяет JWT, серверную сессию и активность пользователя.
 *
 * @param {import('express').Request} req - Входящий HTTP-запрос.
 * @param {import('express').Response} _res - HTTP-ответ.
 * @param {import('express').NextFunction} next - Следующий обработчик.
 * @returns {Promise<void>} Результат передачи управления следующему обработчику.
 */
export const authenticate = async (req, _res, next) => {
  try {
    const authorizationHeader = req.headers.authorization || "";
    const [scheme, token, ...extraParts] = authorizationHeader
      .trim()
      .split(/\s+/);

    if (scheme !== "Bearer" || !token || extraParts.length > 0) {
      throw createHttpError(401, ERROR_MESSAGES.AUTH_REQUIRED);
    }

    const payload = verifyToken(token);

    if (
      !payload ||
      typeof payload !== "object" ||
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
      status: "ACTIVE",
    });

    if (!user) {
      throw createHttpError(401, ERROR_MESSAGES.AUTH_REQUIRED);
    }

    req.user = user;
    req.sessionId = session.id;

    next();
  } catch (error) {
    next(error);
  }
};
