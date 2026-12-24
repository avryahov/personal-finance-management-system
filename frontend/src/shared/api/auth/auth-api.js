import { httpClient } from '../http/http-client.js';

const AUTH_API_BASE_PATH = '/api/v1/auth';

/**
 * Создаёт заявку на регистрацию.
 *
 * @param {{ login: string, email: string, password: string }} payload
 * @param {{ signal?: AbortSignal }} [options]
 * @returns {Promise<import('axios').AxiosResponse['data']>}
 */
export async function createRegistration(payload, { signal } = {}) {
  const response = await httpClient.post(`${AUTH_API_BASE_PATH}/registrations`, payload, {
    signal,
  });

  return response.data;
}

/**
 * Устанавливает PIN для созданной заявки.
 *
 * Registration Token передаётся только в заголовке.
 *
 * @param {{ registrationId: string, pin: string, registrationToken: string }} payload
 * @param {{ signal?: AbortSignal }} [options]
 * @returns {Promise<import('axios').AxiosResponse['data']>}
 */
export async function setRegistrationPin(
  { registrationId, pin, registrationToken },
  { signal } = {},
) {
  const response = await httpClient.put(
    `${AUTH_API_BASE_PATH}/registrations/${encodeURIComponent(registrationId)}/pin`,
    { pin },
    {
      signal,
      headers: {
        'X-Registration-Token': registrationToken,
      },
    },
  );

  return response.data;
}

/**
 * Подтверждает регистрацию.
 *
 * @param {{ registrationId: string, pin: string, registrationToken: string }} payload
 * @param {{ signal?: AbortSignal }} [options]
 * @returns {Promise<import('axios').AxiosResponse['data']>}
 */
export async function confirmRegistration(
  { registrationId, pin, registrationToken },
  { signal } = {},
) {
  const response = await httpClient.post(
    `${AUTH_API_BASE_PATH}/registrations/${encodeURIComponent(registrationId)}/confirm`,
    { pin },
    {
      signal,
      headers: {
        'X-Registration-Token': registrationToken,
      },
    },
  );

  return response.data;
}

/**
 * Выполняет вход пользователя по PIN.
 *
 * @param {{ pin: string }} payload
 * @param {{ signal?: AbortSignal }} [options]
 * @returns {Promise<import('axios').AxiosResponse['data']>}
 */
export async function loginWithPin({ pin }, { signal } = {}) {
  const response = await httpClient.post(`${AUTH_API_BASE_PATH}/sessions`, { pin }, { signal });

  return response.data;
}

/**
 * Получает текущего пользователя по Access JWT.
 *
 * Токен передаётся явно. Функция не читает localStorage,
 * sessionStorage или другие хранилища.
 *
 * @param {string} accessToken
 * @param {{ signal?: AbortSignal }} [options]
 * @returns {Promise<import('axios').AxiosResponse['data']>}
 */
export async function getCurrentSession(accessToken, { signal } = {}) {
  if (typeof accessToken !== 'string' || accessToken.trim() === '') {
    throw new TypeError('Access JWT is required to get the current session.');
  }

  const response = await httpClient.get(`${AUTH_API_BASE_PATH}/session`, {
    signal,
    headers: {
      Authorization: `Bearer ${accessToken}`,
    },
  });

  return response.data;
}
