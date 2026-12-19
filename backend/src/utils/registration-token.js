import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';

/**
 * Создаёт криптографически стойкий токен продолжения регистрации.
 *
 * @returns {{ token: string, tokenHash: string }} Токен и его хеш.
 */
export const createRegistrationToken = () => {
  const token = randomBytes(32).toString('base64url');

  return {
    token,
    tokenHash: hashRegistrationToken(token),
  };
};

/**
 * Вычисляет SHA-256-хеш токена регистрации.
 *
 * @param {string} token - Токен для хеширования.
 * @returns {string} Хеш токена в шестнадцатеричном формате.
 */
const hashRegistrationToken = (token) => {
  return createHash('sha256').update(token).digest('hex');
};

/**
 * Проверяет соответствие токена сохранённому хешу.
 *
 * @param {string} token - Проверяемый токен.
 * @param {string} storedHash - Хеш токена из MongoDB.
 * @returns {boolean} Результат проверки токена.
 */
export const verifyRegistrationToken = (token, storedHash) => {
  if (
    typeof token !== 'string' ||
    token.length !== 43 ||
    typeof storedHash !== 'string' ||
    !/^[a-f0-9]{64}$/i.test(storedHash)
  ) {
    return false;
  }

  const actualHash = Buffer.from(hashRegistrationToken(token), 'hex');
  const expectedHash = Buffer.from(storedHash, 'hex');

  return timingSafeEqual(actualHash, expectedHash);
};
