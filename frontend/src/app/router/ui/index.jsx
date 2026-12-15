import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';

import { RegistrationPage } from '../../../pages/registration';
import { LoginPage } from '../../../pages/login';
import { ROUTE_PATHS } from '../config/route-paths';

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path={ROUTE_PATHS.HOME}
          element={<Navigate to={ROUTE_PATHS.REGISTRATION} replace />}
        />

        <Route path={ROUTE_PATHS.REGISTRATION} element={<RegistrationPage />} />

        <Route path={ROUTE_PATHS.LOGIN} element={<LoginPage />} />

        <Route path="*" element={<Navigate to={ROUTE_PATHS.REGISTRATION} replace />} />
      </Routes>
    </BrowserRouter>
  );
}
