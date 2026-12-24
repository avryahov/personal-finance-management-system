import { useTranslation } from 'react-i18next';

import { Input } from '../../../../shared/ui/input';
import { PasswordInput } from '../../../../shared/ui/password-input';

import styles from './account-details-step.module.scss';

export function AccountDetailsStep({ values, errors, onChange, onBlur, disabled = false }) {
  const { t } = useTranslation();

  return (
    <div className={styles.fields}>
      <div className={styles.field}>
        <label htmlFor="registration-login">{t('registration.fields.login')}</label>
        <Input
          id="registration-login"
          name="login"
          type="text"
          autoComplete="username"
          placeholder={t('registration.placeholders.login')}
          value={values.login}
          onChange={(value) => onChange('login', value)}
          onBlur={() => onBlur('login')}
          disabled={disabled}
          status={errors.login ? 'error' : 'normal'}
          ariaDescribedBy={errors.login ? 'registration-login-error' : undefined}
        />
        {errors.login && (
          <span className={styles.error} id="registration-login-error" role="alert">
            {t(errors.login)}
          </span>
        )}
      </div>

      <div className={styles.field}>
        <label htmlFor="registration-email">{t('registration.fields.email')}</label>
        <Input
          id="registration-email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder={t('registration.placeholders.email')}
          value={values.email}
          onChange={(value) => onChange('email', value)}
          onBlur={() => onBlur('email')}
          disabled={disabled}
          status={errors.email ? 'error' : 'normal'}
          ariaDescribedBy={errors.email ? 'registration-email-error' : undefined}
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
          onBlur={() => onBlur('password')}
          disabled={disabled}
          ariaLabel={t('registration.fields.password')}
          status={errors.password ? 'error' : 'normal'}
          errorMessage={errors.password ? t(errors.password) : ''}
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
          onBlur={() => onBlur('confirmPassword')}
          disabled={disabled}
          ariaLabel={t('registration.fields.confirmPassword')}
          status={errors.confirmPassword ? 'error' : 'normal'}
          errorMessage={errors.confirmPassword ? t(errors.confirmPassword) : ''}
        />
      </div>
    </div>
  );
}
