import { useTranslation } from 'react-i18next';

import { PasswordInput } from '../../../../shared/ui/password-input';

import styles from './account-details-step.module.scss';

/**
 * Отображает первый этап регистрации с данными аккаунта.
 *
 * @param {Object} props - Данные и обработчики полей.
 * @returns {JSX.Element} Поля регистрации аккаунта.
 */
export function AccountDetailsStep({ values, errors, onChange, disabled = false }) {
  const { t } = useTranslation();

  return (
    <div className={styles.fields}>
      <div className={styles.field}>
        <label htmlFor="registration-login">{t('registration.fields.login')}</label>

        <input
          id="registration-login"
          name="login"
          type="text"
          autoComplete="username"
          placeholder={t('registration.placeholders.login')}
          value={values.login}
          onChange={(event) => onChange('login', event.target.value)}
          disabled={disabled}
          aria-invalid={Boolean(errors.login)}
          aria-describedby={errors.login ? 'registration-login-error' : undefined}
        />

        {errors.login && (
          <span className={styles.error} id="registration-login-error" role="alert">
            {t(errors.login)}
          </span>
        )}
      </div>

      <div className={styles.field}>
        <label htmlFor="registration-email">{t('registration.fields.email')}</label>

        <input
          id="registration-email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder={t('registration.placeholders.email')}
          value={values.email}
          onChange={(event) => onChange('email', event.target.value)}
          disabled={disabled}
          aria-invalid={Boolean(errors.email)}
          aria-describedby={errors.email ? 'registration-email-error' : undefined}
        />

        {errors.email && (
          <span className={styles.error} id="registration-email-error" role="alert">
            {t(errors.email)}
          </span>
        )}
      </div>

      <div className={styles.field}>
        <label htmlFor="registration-password">{t('registration.fields.password')}</label>

        <PasswordInput
          id="registration-password"
          name="password"
          autoComplete="new-password"
          placeholder={t('registration.placeholders.password')}
          value={values.password}
          onChange={(value) => onChange('password', value)}
          disabled={disabled}
          ariaLabel={t('registration.fields.password')}
          error={errors.password ? t(errors.password) : ''}
        />
      </div>

      <div className={styles.field}>
        <label htmlFor="registration-confirm-password">
          {t('registration.fields.confirmPassword')}
        </label>

        <PasswordInput
          id="registration-confirm-password"
          name="confirmPassword"
          autoComplete="new-password"
          placeholder={t('registration.placeholders.confirmPassword')}
          value={values.confirmPassword}
          onChange={(value) => onChange('confirmPassword', value)}
          disabled={disabled}
          ariaLabel={t('registration.fields.confirmPassword')}
          error={errors.confirmPassword ? t(errors.confirmPassword) : ''}
        />
      </div>
    </div>
  );
}
