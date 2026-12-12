import { AppProviders } from "../../../providers/app-providers";
import { ErrorBoundary } from "../../error-boundary";

export function App() {
  return (
    <ErrorBoundary>
      <AppProviders>
        {/* Роутер будет подключён после реализации слоя Pages. */}
      </AppProviders>
    </ErrorBoundary>
  );
}
