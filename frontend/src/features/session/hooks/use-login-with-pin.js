import { useMutation, useQueryClient } from '@tanstack/react-query';

import { setAccessToken } from '../../../shared/api/auth/token-storage.js';

import { createSession } from '../api/session-api.js';
import { CURRENT_SESSION_QUERY_KEY } from './use-current-session.js';

/**
 * Выполняет сценарий входа по PIN.
 *
 * После успешного ответа Backend:
 * 1. Сохраняет Access JWT в sessionStorage.
 * 2. Обновляет кеш текущей пользовательской сессии.
 *
 * Backend остаётся источником истины об авторизации.
 */
export function useLoginWithPin() {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (pin) => {
      const session = await createSession({ pin });

      setAccessToken(session.token);

      return session;
    },

    onSuccess: (session) => {
      queryClient.setQueryData(CURRENT_SESSION_QUERY_KEY, {
        user: session.user,
      });
    },
  });

  return {
    login: mutation.mutateAsync,
    isPending: mutation.isPending,
    error: mutation.error,
    data: mutation.data,
    reset: mutation.reset,
  };
}
