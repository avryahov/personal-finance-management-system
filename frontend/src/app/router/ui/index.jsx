import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';

import { RegistrationPage } from '../../../pages/registration';
import { LoginPage } from '../../../pages/login';
import { PinRecoveryPage } from '../../../pages/pin-recovery-page';
import { ROUTE_PATHS } from '../../../shared/config/route-paths.js';
import { useDocumentMetadata } from '../hooks/use-document-metadata.js';

function RouterContent() {
  useDocumentMetadata();

  return (
    <Routes>
      <Route path={ROUTE_PATHS.HOME} element={<Navigate to={ROUTE_PATHS.LOGIN} replace />} />

      <Route path={ROUTE_PATHS.REGISTRATION} element={<RegistrationPage />} />

      <Route path={ROUTE_PATHS.LOGIN} element={<LoginPage />} />

      <Route path={ROUTE_PATHS.PIN_RECOVERY} element={<PinRecoveryPage />} />

      <Route path="*" element={<Navigate to={ROUTE_PATHS.REGISTRATION} replace />} />
    </Routes>
  );
}

export function AppRouter() {
  return (
    <BrowserRouter>
      <RouterContent />
    </BrowserRouter>
  );
}
