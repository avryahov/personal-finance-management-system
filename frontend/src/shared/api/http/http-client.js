import axios from 'axios';

import { getAccessToken } from '../auth/token-storage.js';
import { API_CONFIG } from '../config/api-config.js';
import { normalizeApiError } from '../errors/normalize-api-error.js';

const axiosInstance = axios.create(API_CONFIG);

/**
 * Добавляет актуальный Bearer JWT к каждому запросу.
 *
 * HTTP-клиент не управляет жизненным циклом сессии.
 */
axiosInstance.interceptors.request.use((config) => {
  const token = getAccessToken();

  if (token) {
    config.headers.set('Authorization', `Bearer ${token}`);
  } else {
    config.headers.delete('Authorization');
  }

  return config;
});

axiosInstance.interceptors.response.use(
  (response) => response,

  (error) => Promise.reject(normalizeApiError(error)),
);

/**
 * HTTP-клиент Axios с Bearer-аутентификацией
 * и нормализацией ошибок.
 *
 * @type {import('axios').AxiosInstance}
 */
export const httpClient = axiosInstance;
