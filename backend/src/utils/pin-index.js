import { createHmac } from 'node:crypto';

import { readPinIndexEnv } from '../config/env.js';

const PIN_PATTERN = /^\d{4}$/;

/**
 * Создаёт детерминированный HMAC-индекс PIN.
 *
 * Argon2id остаётся основным механизмом хеширования PIN.
 * HMAC используется исключительно для поиска пользователя
 * и обеспечения глобальной уникальности PIN.
 *
 * @param {string} pin - Четырёхзначный PIN.
 * @returns {string} HMAC-SHA256 в hex.
 */
export const createPinIndex = (pin) => {
  if (typeof pin !== 'string' || !PIN_PATTERN.test(pin)) {
    throw new TypeError('PIN must contain exactly 4 digits');
  }

  const { pinIndexSecret } = readPinIndexEnv();

  return createHmac('sha256', pinIndexSecret)
    .update(`pfms:pin-index:v1:${pin}`, 'utf8')
    .digest('hex');
};
