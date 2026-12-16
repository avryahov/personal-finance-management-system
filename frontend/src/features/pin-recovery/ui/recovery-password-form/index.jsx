import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { PasswordInput } from '../../../../shared/ui/password-input';

import styles from './recovery-password-form.module.scss';

export function RecoveryPasswordForm({ onBack }) {
  const { t } = useTranslation();
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const handlePasswordChange = (nextPassword) => {
    setPassword(nextPassword);
    setError('');
    setNotice('');
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setNotice('');

    if (!password) {
      setError(t('pinRecovery.validation.passwordRequired'));
      return;
    }

    setError('');

    // Password verification must be performed by Backend.
    // Do not simulate a successful recovery or move to PIN setup.
    setNotice(t('pinRecovery.apiUnavailable'));
  };

  return (
    <section aria-labelledby="pin-recovery-title">
      <h1 className={styles.title} id="pin-recovery-title">
        {t('pinRecovery.title')}
      </h1>
      <p className={styles.description}>{t('pinRecovery.description')}</p>

      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="pin-recovery-password">
            {t('pinRecovery.passwordLabel')}
          </label>
          <PasswordInput
            id="pin-recovery-password"
            name="password"
            value={password}
            onChange={handlePasswordChange}
            placeholder={t('pinRecovery.passwordPlaceholder')}
            autoComplete="current-password"
            autoFocus
            status={error ? 'error' : 'normal'}
            errorMessage={error}
            ariaLabel={t('pinRecovery.passwordLabel')}
          />
        </div>

        <button className={styles.submitButton} type="submit">
          {t('pinRecovery.continue')}
        </button>
      </form>

      {notice && (
        <p className={styles.notice} role="status">
          {notice}
        </p>
      )}

      <button className={styles.backButton} type="button" onClick={onBack}>
        <i className="fa-solid fa-arrow-left" aria-hidden="true" />
        {t('pinRecovery.backToLogin')}
      </button>
    </section>
  );
}
