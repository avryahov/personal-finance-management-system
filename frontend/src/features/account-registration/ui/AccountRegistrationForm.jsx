import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { PasswordInput } from '../../../shared/ui/password-input';

import { validateRegistration } from '../model/registration-validation';

import styles from './AccountRegistrationForm.module.scss';

/**
 * Начальные значения регистрационной формы.
 *
 * @type {Object}
 */
const INITIAL_VALUES = {
  login: '',
  email: '',
  password: '',
  confirmPassword: '',
};

/**
 * Форма первого этапа регистрации пользователя.
 *
 * После локальной проверки передаёт регистрационные данные
 * вызывающему модулю через onSubmit.
 *
 * @param {Object} props - Свойства компонента.
 * @param {Function} props.onSubmit - Обработчик отправки валидных данных.
 * @param {Function} [props.onLogin] - Обработчик перехода ко входу.
 * @returns {JSX.Element} Форма регистрации.
 */
export function AccountRegistrationForm({ onSubmit, onLogin }) {
  const { t } = useTranslation();

  const [values, setValues] = useState(INITIAL_VALUES);
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');

  /**
   * Обновляет значение поля и очищает его прежнюю ошибку.
   *
   * @param {string} field - Имя поля.
   * @param {string} value - Новое значение.
   */
  const handleChange = (field, value) => {
    setValues((currentValues) => ({
      ...currentValues,
      [field]: value,
    }));

    setErrors((currentErrors) => ({
      ...currentErrors,
      [field]: '',
      ...(field === 'password' ? { confirmPassword: '' } : {}),
    }));

    setSubmitError('');
  };

  /**
   * Проверяет форму и передаёт данные вызывающему модулю.
   *
   * Confirm Password не включается в передаваемый объект.
   *
   * @param {SubmitEvent} event - Событие отправки формы.
   * @returns {Promise<void>}
   */
  const handleSubmit = async (event) => {
    event.preventDefault();

    if (isSubmitting) {
      return;
    }

    const validationErrors = validateRegistration(values);

    setErrors(validationErrors);

    if (Object.values(validationErrors).some(Boolean)) {
      return;
    }

    setIsSubmitting(true);
    setSubmitError('');

    try {
      await onSubmit({
        login: values.login.trim(),
        email: values.email.trim(),
        password: values.password,
      });
    } catch {
      setSubmitError(t('registration.submitError'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className={styles.registration}>
      <div
        className={styles.steps}
        role="group"
        aria-label={t('registration.step', { current: 1, total: 3 })}
      >
        <span className={`${styles.step} ${styles.active}`} />
        <span className={styles.step} />
        <span className={styles.step} />
      </div>

      <h1 className={styles.title}>{t('registration.title')}</h1>

      <p className={styles.description}>{t('registration.description')}</p>

      <form className={styles.form} onSubmit={handleSubmit} noValidate aria-busy={isSubmitting}>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="registration-login">
            {t('registration.fields.login')}
          </label>

          <input
            className={styles.input}
            id="registration-login"
            name="login"
            type="text"
            autoComplete="username"
            placeholder={t('registration.placeholders.login')}
            value={values.login}
            onChange={(event) => handleChange('login', event.target.value)}
            disabled={isSubmitting}
            aria-invalid={Boolean(errors.login)}
            aria-describedby={errors.login ? 'registration-login-error' : undefined}
          />

          {errors.login && (
            <p className={styles.fieldError} id="registration-login-error" role="alert">
              {t(errors.login)}
            </p>
          )}
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="registration-email">
            {t('registration.fields.email')}
          </label>

          <input
            className={styles.input}
            id="registration-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder={t('registration.placeholders.email')}
            value={values.email}
            onChange={(event) => handleChange('email', event.target.value)}
            disabled={isSubmitting}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'registration-email-error' : undefined}
          />

          {errors.email && (
            <p className={styles.fieldError} id="registration-email-error" role="alert">
              {t(errors.email)}
            </p>
          )}
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="registration-password">
            {t('registration.fields.password')}
          </label>

          <PasswordInput
            id="registration-password"
            name="password"
            value={values.password}
            onChange={(value) => handleChange('password', value)}
            placeholder={t('registration.placeholders.password')}
            autoComplete="new-password"
            disabled={isSubmitting}
            status={errors.password ? 'error' : 'normal'}
            errorMessage={errors.password ? t(errors.password) : ''}
            ariaLabel={t('registration.fields.password')}
          />
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="registration-confirm-password">
            {t('registration.fields.confirmPassword')}
          </label>

          <PasswordInput
            id="registration-confirm-password"
            name="confirmPassword"
            value={values.confirmPassword}
            onChange={(value) => handleChange('confirmPassword', value)}
            placeholder={t('registration.placeholders.confirmPassword')}
            autoComplete="new-password"
            disabled={isSubmitting}
            status={errors.confirmPassword ? 'error' : 'normal'}
            errorMessage={errors.confirmPassword ? t(errors.confirmPassword) : ''}
            ariaLabel={t('registration.fields.confirmPassword')}
          />
        </div>

        {submitError && (
          <p className={styles.submitError} role="alert">
            {submitError}
          </p>
        )}

        <button className={styles.submitButton} type="submit" disabled={isSubmitting}>
          {isSubmitting ? t('registration.submitting') : t('actions.continue')}
          <span aria-hidden="true">→</span>
        </button>
      </form>

      {onLogin && (
        <div className={styles.footer}>
          {t('registration.alreadyHaveAccount')}{' '}
          <button
            className={styles.loginLink}
            type="button"
            onClick={onLogin}
            disabled={isSubmitting}
          >
            {t('registration.loginLink')}
          </button>
        </div>
      )}
    </section>
  );
}
