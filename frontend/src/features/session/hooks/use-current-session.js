import { useQuery } from '@tanstack/react-query';

import { ApiError } from '../../../shared/api/index.js';
import { clearAccessToken, getAccessToken } from '../../../shared/api/auth/token-storage.js';

import { fetchCurrentSession } from '../api/session-api.js';

/**
 * Ключ кеша текущей сессии.
 */
export const CURRENT_SESSION_QUERY_KEY = Object.freeze(['auth', 'current-session']);

/**
 * Загружает текущую сессию пользователя.
 *
 * При HTTP 401 удаляет локальный JWT.
 * При сетевых и серверных ошибках токен сохраняется:
 * отсутствие связи с Backend не означает завершение сессии.
 *
 * @param {boolean} enabled
 */
export function useCurrentSession(enabled = true) {
  const hasToken = Boolean(getAccessToken());

  return useQuery({
    queryKey: CURRENT_SESSION_QUERY_KEY,

    queryFn: async ({ signal }) => {
      try {
        return await fetchCurrentSession(signal);
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) {
          clearAccessToken();
        }

        throw error;
      }
    },

    enabled: enabled && hasToken,
    retry: false,
    staleTime: 60_000,
  });
}
