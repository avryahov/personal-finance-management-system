import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { ROUTE_PATHS } from '../../../shared/config/route-paths.js';
import { useLoginWithPin } from '../../../features/session';
import { PinCodeInput } from '../../../shared/ui/pin-code-input';

import styles from './login-page.module.scss';

export function LoginPage() {
  const { t } = useTranslation();

  const [pin, setPin] = useState('');

  const { login, isPending, error, data, reset } = useLoginWithPin();

  const handlePinComplete = async (completedPin) => {
    if (isPending) {
      return;
    }

    try {
      await login(completedPin);
      setPin('');
    } catch {
      setPin('');
    }
  };

  const handlePinChange = (nextPin) => {
    setPin(nextPin);
    reset();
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

        <section className={styles.card} aria-labelledby="login-title">
          <h1 className={styles.title} id="login-title">
            {t('login.title')}
          </h1>

          <p className={styles.description}>{t('login.description')}</p>

          <div className={styles.pinArea}>
            <PinCodeInput
              value={pin}
              onChange={handlePinChange}
              onComplete={handlePinComplete}
              disabled={isPending}
              autoFocus
              ariaLabel={t('login.pinLabel')}
            />
          </div>

          {isPending && (
            <p className={styles.notice} role="status">
              {t('registration.submitting')}
            </p>
          )}

          {error && (
            <p className={styles.notice} role="alert">
              {error.message}
            </p>
          )}

          {data && (
            <p className={styles.notice} role="status">
              {data.user.login}
            </p>
          )}

          <nav className={styles.links} aria-label={t('login.navigationLabel')}>
            <Link className={styles.textButton} to={ROUTE_PATHS.PIN_RECOVERY}>
              {t('login.forgotPin')}
            </Link>
            <Link className={styles.link} to={ROUTE_PATHS.REGISTRATION}>
              {t('login.createAccount')}
            </Link>
          </nav>
        </section>

        <footer className={styles.footer}>{t('app.name')}</footer>
      </div>
    </main>
  );
}
