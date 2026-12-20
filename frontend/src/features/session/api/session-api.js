import { httpClient } from '../../../shared/api/index.js';

/**
 * Получает публичные данные текущего пользователя.
 *
 * Авторизация выполняется HTTP-клиентом через Bearer JWT.
 *
 * @param {AbortSignal} [signal]
 * @returns {Promise<CurrentSessionResponse>}
 */
export const fetchCurrentSession = async (signal) => {
  const response = await httpClient.get('/api/v1/auth/session', {
    signal,
  });

  return response.data;
};
