import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { ROUTE_PATHS } from '../../../shared/config/route-paths.js';

import { registerAccount } from '../../../features/account-registration/api/index.js';
import styles from './registration-page.module.scss';

export function RegistrationPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const handleSubmit = async (payload) => {
    await registerAccount(payload);
    navigate(ROUTE_PATHS.LOGIN, { replace: true });
  };

  return (
    <main className={styles.page}>
      <section className={styles.card}>
        <div className={styles.brand}>
          <span className={styles.brandMark}>
            <img src="/brand/wallet.svg" alt="" aria-hidden="true" />
          </span>
          <p className={styles.brandName}>{t('app.name')}</p>
        </div>

        <RegistrationForm onSubmit={handleSubmit} onLogin={() => navigate(ROUTE_PATHS.LOGIN)} />
      </section>
    </main>
  );
}
