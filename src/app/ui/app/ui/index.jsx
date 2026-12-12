import { AppProviders } from "../../../providers/app-providers";
import { ErrorBoundary } from "../../error-boundary";

/**
 * Корневой компонент приложения.
 *
 * Оборачивает дерево интерфейса в границу ошибок и глобальные провайдеры.
 *
 * @returns {JSX.Element} Корневой элемент приложения.
 */
export function App() {
  return (
    <ErrorBoundary>
      <AppProviders>
        {/* Роутер будет подключён после реализации слоя Pages. */}
      </AppProviders>
    </ErrorBoundary>
  );
}
