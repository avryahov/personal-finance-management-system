import { createHmac } from 'node:crypto';

import { readPinIndexEnv } from '../config/env.js';

import PinLoginAttempt from '../models/pin-login-attempt.model.js';

const MAX_FAILED_ATTEMPTS = 3;
const WINDOW_DURATION_MS = 15 * 60 * 1000;
const LOCK_DURATION_MS = 15 * 60 * 1000;
const RECORD_TTL_MS = 30 * 60 * 1000;

const createIpHash = (ip) => {
  const { pinIndexSecret } = readPinIndexEnv();

  return createHmac('sha256', pinIndexSecret)
    .update('pfms:pin-login-ip:v1:')
    .update(ip)
    .digest('hex');
};

const isDuplicateKeyError = (error) => error?.code === 11000;

const createAttemptUpdatePipeline = (now) => {
  const windowExpiredBefore = new Date(now.getTime() - WINDOW_DURATION_MS);
  const lockedUntil = new Date(now.getTime() + LOCK_DURATION_MS);
  const expiresAt = new Date(now.getTime() + RECORD_TTL_MS);

  const windowExpired = {
    $or: [
      { $eq: [{ $type: '$windowStartedAt' }, 'missing'] },
      { $lte: ['$windowStartedAt', windowExpiredBefore] },
    ],
  };

  const nextFailedAttempts = {
    $cond: [windowExpired, 1, { $add: [{ $ifNull: ['$failedAttempts', 0] }, 1] }],
  };

  const shouldStartLock = {
    $and: [
      { $eq: [{ $ifNull: ['$lockedUntil', null] }, null] },
      { $gte: [nextFailedAttempts, MAX_FAILED_ATTEMPTS] },
    ],
  };

  return [
    {
      $set: {
        windowStartedAt: {
          $cond: [windowExpired, now, '$windowStartedAt'],
        },
        failedAttempts: nextFailedAttempts,
        lockedUntil: {
          $cond: [
            windowExpired,
            null,
            {
              $cond: [shouldStartLock, lockedUntil, { $ifNull: ['$lockedUntil', null] }],
            },
          ],
        },
        expiresAt,
      },
    },
  ];
};

/**
 * Возвращает текущее состояние ограничения для IP.
 *
 * @param {string} ip
 * @returns {Promise<{lockedUntil: Date | null}>}
 */
export const getPinLoginRateLimit = async (ip) => {
  const ipHash = createIpHash(ip);

  const attempt = await PinLoginAttempt.findOne({ ipHash }).lean();

  if (!attempt?.lockedUntil || attempt.lockedUntil <= new Date()) {
    return { lockedUntil: null };
  }

  return { lockedUntil: attempt.lockedUntil };
};

/**
 * Регистрирует неудачную попытку PIN-входа.
 *
 * Атомарно обновляет счётчик и обрабатывает конкурентное создание
 * первой записи для одного IP.
 *
 * @param {string} ip
 * @returns {Promise<{failedAttempts: number, lockedUntil: Date | null}>}
 */
export const recordFailedPinLogin = async (ip) => {
  const ipHash = createIpHash(ip);
  const now = new Date();
  const update = createAttemptUpdatePipeline(now);

  // true → false → true:
  // 1. Пытаемся создать запись.
  // 2. При E11000 обновляем уже созданную конкурентным запросом запись.
  // 3. Если запись успел удалить TTL-механизм, повторяем создание.
  for (const upsert of [true, false, true]) {
    try {
      const attempt = await PinLoginAttempt.findOneAndUpdate({ ipHash }, update, {
        upsert,
        returnDocument: 'after',
        setDefaultsOnInsert: true,
        updatePipeline: true,
      });

      if (attempt) {
        return {
          failedAttempts: attempt.failedAttempts,
          lockedUntil: attempt.lockedUntil,
        };
      }
    } catch (error) {
      if (!isDuplicateKeyError(error)) {
        throw error;
      }
    }
  }

  throw new Error('Unable to update PIN login rate limit');
};

/**
 * Сбрасывает состояние ограничения после успешного входа.
 *
 * Использует атомарное обновление вместо удаления документа:
 * конкурентные неудачные попытки упорядочиваются MongoDB относительно
 * операции сброса.
 *
 * @param {string} ip
 * @returns {Promise<void>}
 */
export const resetPinLoginRateLimit = async (ip) => {
  const ipHash = createIpHash(ip);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + RECORD_TTL_MS);

  await PinLoginAttempt.updateOne(
    { ipHash },
    {
      $set: {
        windowStartedAt: now,
        failedAttempts: 0,
        lockedUntil: null,
        expiresAt,
      },
    },
  );
};
