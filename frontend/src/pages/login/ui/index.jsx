import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { ROUTE_PATHS } from '../../../app/router/config/route-paths';
import { PinCodeInput } from '../../../shared/ui/pin-code-input';

import styles from './login-page.module.scss';

export function LoginPage() {
  const { t } = useTranslation();
  const [pin, setPin] = useState('');
  const [notice, setNotice] = useState('');

  const handlePinComplete = () => {
    setPin('');

    // The authentication API contract is not approved/implemented yet.
    // Do not simulate a successful login or validate a hard-coded PIN.
    setNotice(t('login.apiUnavailable'));
  };

  const handlePinChange = (nextPin) => {
    setPin(nextPin);
    setNotice('');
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
              autoFocus
              ariaLabel={t('login.pinLabel')}
            />
          </div>

          {notice && (
            <p className={styles.notice} role="status">
              {notice}
            </p>
          )}

          <nav className={styles.links} aria-label={t('login.navigationLabel')}>
            <button
              className={styles.textButton}
              type="button"
              onClick={() => setNotice(t('login.recoveryUnavailable'))}
            >
              {t('login.forgotPin')}
            </button>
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
