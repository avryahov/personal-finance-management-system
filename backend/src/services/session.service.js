import { createHash, timingSafeEqual } from "node:crypto";
import mongoose from "mongoose";
import Session from "../models/session.model.js";
import { signToken } from "../utils/token.js";

/**
 * Время бездействия до истечения сессии — 10 минут.
 *
 * @type {number}
 */
const SESSION_IDLE_TIMEOUT_MS = 10 * 60 * 1000;

/**
 * Абсолютный срок сессии синхронизирован с текущим сроком JWT — 7 дней.
 *
 * @type {number}
 */
const SESSION_ABSOLUTE_TIMEOUT_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * Вычисляет SHA-256-хеш переданного токена.
 *
 * @param {string} token - JWT для хеширования.
 * @returns {string} Хеш токена в шестнадцатеричном формате.
 */
const hashToken = (token) => {
  return createHash("sha256").update(token).digest("hex");
};

/**
 * Проверяет соответствие JWT сохранённому хешу без утечки времени сравнения.
 *
 * @param {string} storedHash - Хеш токена, сохранённый в MongoDB.
 * @param {string} token - Проверяемый JWT.
 * @returns {boolean} Результат проверки соответствия токена.
 */
const isTokenHashValid = (storedHash, token) => {
  if (
    typeof storedHash !== "string" ||
    !/^[a-f0-9]{64}$/i.test(storedHash) ||
    typeof token !== "string" ||
    token.length === 0
  ) {
    return false;
  }

  const actualHash = Buffer.from(hashToken(token), "hex");
  const expectedHash = Buffer.from(storedHash, "hex");

  return timingSafeEqual(actualHash, expectedHash);
};

/**
 * Создаёт серверную сессию и связывает её с подписанным JWT.
 *
 * @param {string | import('mongoose').Types.ObjectId} userId - Идентификатор пользователя.
 * @param {{ mongoSession?: import('mongoose').ClientSession }} options - Параметры создания.
 * @returns {Promise<{ token: string, session: import('mongoose').Document }>}
 * Созданный JWT и документ сессии.
 * @throws {TypeError} Если идентификатор пользователя некорректен.
 */
export const createSession = async (userId, options = {}) => {
  if (!mongoose.isObjectIdOrHexString(userId)) {
    throw new TypeError("userId must be a valid MongoDB ObjectId");
  }

  const now = new Date();
  const sessionId = new mongoose.Types.ObjectId();

  const absoluteExpiresAt = new Date(
    now.getTime() + SESSION_ABSOLUTE_TIMEOUT_MS,
  );

  const expiresAt = new Date(
    Math.min(
      now.getTime() + SESSION_IDLE_TIMEOUT_MS,
      absoluteExpiresAt.getTime(),
    ),
  );

  const token = signToken({
    userId: userId.toString(),
    sessionId: sessionId.toString(),
  });

  const sessionData = {
    _id: sessionId,
    userId,
    tokenHash: hashToken(token),
    createdAt: now,
    lastActivityAt: now,
    expiresAt,
    absoluteExpiresAt,
  };

  const session = options.mongoSession
    ? (
        await Session.create([sessionData], {
          session: options.mongoSession,
        })
      )[0]
    : await Session.create(sessionData);

  return {
    token,
    session,
  };
};

/**
 * Находит действующую сессию и проверяет принадлежность ей JWT.
 *
 * @param {{ sessionId: string, token: string }} params - Идентификатор сессии и JWT.
 * @returns {Promise<import('mongoose').Document | null>}
 * Документ действующей сессии или null, если проверка не пройдена.
 */
export const findActiveSession = async ({ sessionId, token }) => {
  if (
    typeof sessionId !== "string" ||
    !mongoose.isObjectIdOrHexString(sessionId) ||
    typeof token !== "string" ||
    token.length === 0
  ) {
    return null;
  }

  const now = new Date();

  const session = await Session.findOne({
    _id: sessionId,
    expiresAt: { $gt: now },
    absoluteExpiresAt: { $gt: now },
  }).select("+tokenHash");

  if (!session) {
    return null;
  }

  if (!isTokenHashValid(session.tokenHash, token)) {
    return null;
  }

  return session;
};

/**
 * Продлевает срок бездействия после явной активности пользователя.
 *
 * Атомарное обновление не позволяет конкурентным запросам сократить
 * уже установленный срок действия сессии.
 *
 * @param {string} sessionId - Идентификатор сессии.
 * @returns {Promise<boolean>} Результат обновления действующей сессии.
 */
export const refreshSessionActivity = async (sessionId) => {
  if (
    typeof sessionId !== "string" ||
    !mongoose.isObjectIdOrHexString(sessionId)
  ) {
    return false;
  }

  const now = new Date();

  const nextExpiresAt = new Date(now.getTime() + SESSION_IDLE_TIMEOUT_MS);

  const result = await Session.updateOne(
    {
      _id: sessionId,
      expiresAt: { $gt: now },
      absoluteExpiresAt: { $gt: now },
    },
    [
      {
        $set: {
          lastActivityAt: {
            $max: ["$lastActivityAt", now],
          },
          expiresAt: {
            $min: [
              {
                $max: ["$expiresAt", nextExpiresAt],
              },
              "$absoluteExpiresAt",
            ],
          },
        },
      },
    ],
  );

  return result.matchedCount === 1;
};

/**
 * Отзывает указанную сессию, удаляя её серверную запись.
 *
 * @param {string} sessionId - Идентификатор сессии.
 * @returns {Promise<boolean>} Признак удаления сессии.
 */
export const revokeSession = async (sessionId) => {
  if (
    typeof sessionId !== "string" ||
    !mongoose.isObjectIdOrHexString(sessionId)
  ) {
    return false;
  }

  const result = await Session.deleteOne({
    _id: sessionId,
  });

  return result.deletedCount === 1;
};
