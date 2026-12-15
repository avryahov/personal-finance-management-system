import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { RegistrationForm } from '../../../features/account-registration';
import { ROUTE_PATHS } from '../../../app/router/config/route-paths';

import styles from './registration-page.module.scss';

export function RegistrationPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const handleSubmit = async () => {
    throw new Error('registration.submitError');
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
