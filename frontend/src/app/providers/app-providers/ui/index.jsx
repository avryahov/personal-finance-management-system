import { I18nextProvider } from 'react-i18next';

import { i18n } from '../../../../shared/i18n';
import { QueryProvider } from '../../query-provider';
import { initializeThemePreference } from '../../../../shared/config/theme-preference.js';

/**
 * Подключает глобальные провайдеры приложения.
 *
 * Оборачивает дерево интерфейса в провайдер i18next и провайдер
 * клиента TanStack Query.
 *
 * @param {Object} props - Свойства компонента.
 * @param {ReactNode} props.children - Дочернее дерево интерфейса.
 * @returns {JSX.Element} Дерево с подключёнными провайдерами.
 */
export function AppProviders({ children }) {
  initializeThemePreference();
  return (
    <I18nextProvider i18n={i18n}>
      <QueryProvider>{children}</QueryProvider>
    </I18nextProvider>
  );
}
