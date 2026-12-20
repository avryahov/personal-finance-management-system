import { httpClient } from '../../../shared/api/index.js';

/**
 * Выполняет вход пользователя по PIN.
 *
 * @param {{ pin: string }} request
 * @returns {Promise<CreateSessionResponse>}
 */
export const createSession = async ({ pin }) => {
  const response = await httpClient.post('/api/v1/auth/sessions', {
    pin,
  });

  return response.data;
};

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
