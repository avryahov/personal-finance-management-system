import { AppProviders } from '../../../providers/app-providers';
import { AppRouter } from '../../../router';
import { ErrorBoundary } from '../../error-boundary';
import { AppControls } from '../../../../features/interface-preferences';

export function App() {
  return (
    <ErrorBoundary>
      <AppProviders>
        <AppControls />
        <AppRouter />
      </AppProviders>
    </ErrorBoundary>
  );
}
