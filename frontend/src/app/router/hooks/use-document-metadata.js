import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { ROUTE_PATHS } from '../../../shared/config/route-paths';

const PAGE_TITLE_KEYS = {
  [ROUTE_PATHS.REGISTRATION]: 'app.pageTitles.registration',
  [ROUTE_PATHS.LOGIN]: 'app.pageTitles.login',
  [ROUTE_PATHS.PIN_RECOVERY]: 'app.pageTitles.pinRecovery',
};

export function useDocumentMetadata() {
  const location = useLocation();
  const { t, i18n } = useTranslation();

  useEffect(() => {
    const language = (i18n.resolvedLanguage || i18n.language || 'ru').split('-')[0];
    const pageTitleKey = PAGE_TITLE_KEYS[location.pathname];

    document.documentElement.lang = language;
    document.title = pageTitleKey ? `${t(pageTitleKey)} — ${t('app.name')}` : t('app.name');
  }, [i18n.language, i18n.resolvedLanguage, location.pathname, t]);
}
