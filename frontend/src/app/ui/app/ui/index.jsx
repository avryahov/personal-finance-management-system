import { AppProviders } from '../../../providers/app-providers';
import { AppRouter } from '../../../router';
import { ErrorBoundary } from '../../error-boundary';

export function App() {
  return (
    <ErrorBoundary>
      <AppProviders>
        <AppRouter />
      </AppProviders>
    </ErrorBoundary>
  );
}
