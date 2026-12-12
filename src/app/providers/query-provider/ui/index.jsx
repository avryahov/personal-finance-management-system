import { QueryClientProvider } from "@tanstack/react-query";

import { queryClient } from "../model/query-client";

/**
 * Предоставляет дочернему дереву клиент запросов TanStack Query.
 *
 * @param {Object} props - Свойства компонента.
 * @param {ReactNode} props.children - Дочернее дерево интерфейса.
 * @returns {JSX.Element} Дерево с провайдером клиента запросов.
 */
export function QueryProvider({ children }) {
  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
}
