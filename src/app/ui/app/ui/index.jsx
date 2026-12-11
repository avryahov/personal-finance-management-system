import { AppProviders } from "../../../providers/app-providers";
import { ErrorBoundary } from "../../error-boundary";

export function App() {
  return (
    <ErrorBoundary>
      <AppProviders>
        {/* Router will be connected after Pages implementation. */}
      </AppProviders>
    </ErrorBoundary>
  );
}
