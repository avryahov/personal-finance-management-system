import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { RecoveryPasswordForm } from '../../../features/pin-recovery';
import { ROUTE_PATHS } from '../../../app/router/config/route-paths';

import styles from './pin-recovery-page.module.scss';

export function PinRecoveryPage() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const handleBack = () => {
    navigate(ROUTE_PATHS.LOGIN);
  };

  return (
    <main className={styles.page}>
      <div className={styles.container}>
        <header className={styles.brand}>
          <span className={styles.brandMark} aria-hidden="true">
            <i className="fa-solid fa-wallet" />
          </span>
          <span className={styles.brandName}>Personal Finance</span>
        </header>

        <section className={styles.card}>
          <RecoveryPasswordForm onBack={handleBack} />
        </section>

        <footer className={styles.footer}>{t('app.name')}</footer>
      </div>
    </main>
  );
}
