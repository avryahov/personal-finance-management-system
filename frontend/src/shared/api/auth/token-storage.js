const ACCESS_TOKEN_KEY = 'pfms.access-token';

/**
 * Возвращает sessionStorage, если он доступен.
 *
 * @returns {Storage | null}
 */
const getStorage = () => {
  if (typeof window === 'undefined') {
    return null;
  }

  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
};

/**
 * Возвращает сохранённый Access JWT.
 *
 * @returns {string | null}
 */
export const getAccessToken = () => {
  return getStorage()?.getItem(ACCESS_TOKEN_KEY) ?? null;
};

/**
 * Сохраняет Access JWT.
 *
 * @param {string} token
 * @returns {void}
 */
export const setAccessToken = (token) => {
  if (typeof token !== 'string' || token.trim().length === 0) {
    throw new TypeError('Access Token must be a non-empty string');
  }

  const storage = getStorage();

  if (!storage) {
    throw new Error('sessionStorage is unavailable');
  }

  storage.setItem(ACCESS_TOKEN_KEY, token);
};

/**
 * Удаляет Access JWT.
 *
 * @returns {void}
 */
export const clearAccessToken = () => {
  getStorage()?.removeItem(ACCESS_TOKEN_KEY);
};
