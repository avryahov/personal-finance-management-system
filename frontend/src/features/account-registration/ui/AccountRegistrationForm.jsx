import { useState } from 'react';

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
      setSubmitError('Не удалось отправить данные. Попробуйте ещё раз.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className={styles.registration}>
      <div className={styles.steps} aria-label="Этап 1 из 3">
        <span className={`${styles.step} ${styles.active}`} />
        <span className={styles.step} />
        <span className={styles.step} />
      </div>

      <h1 className={styles.title}>Создание аккаунта</h1>

      <p className={styles.description}>Заполните данные для регистрации.</p>

      <form className={styles.form} onSubmit={handleSubmit} noValidate>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="registration-login">
            Login
          </label>

          <input
            className={styles.input}
            id="registration-login"
            name="login"
            type="text"
            autoComplete="username"
            placeholder="Введите логин"
            value={values.login}
            onChange={(event) => handleChange('login', event.target.value)}
            disabled={isSubmitting}
            aria-invalid={Boolean(errors.login)}
            aria-describedby={errors.login ? 'registration-login-error' : undefined}
          />

          {errors.login && (
            <p className={styles.fieldError} id="registration-login-error" role="alert">
              {errors.login}
            </p>
          )}
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="registration-email">
            Email
          </label>

          <input
            className={styles.input}
            id="registration-email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="name@example.com"
            value={values.email}
            onChange={(event) => handleChange('email', event.target.value)}
            disabled={isSubmitting}
            aria-invalid={Boolean(errors.email)}
            aria-describedby={errors.email ? 'registration-email-error' : undefined}
          />

          {errors.email && (
            <p className={styles.fieldError} id="registration-email-error" role="alert">
              {errors.email}
            </p>
          )}
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="registration-password">
            Password
          </label>

          <PasswordInput
            id="registration-password"
            name="password"
            value={values.password}
            onChange={(value) => handleChange('password', value)}
            placeholder="Введите пароль"
            autoComplete="new-password"
            disabled={isSubmitting}
            status={errors.password ? 'error' : 'normal'}
            errorMessage={errors.password || ''}
            ariaLabel="Password"
          />
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="registration-confirm-password">
            Confirm Password
          </label>

          <PasswordInput
            id="registration-confirm-password"
            name="confirmPassword"
            value={values.confirmPassword}
            onChange={(value) => handleChange('confirmPassword', value)}
            placeholder="Повторите пароль"
            autoComplete="new-password"
            disabled={isSubmitting}
            status={errors.confirmPassword ? 'error' : 'normal'}
            errorMessage={errors.confirmPassword || ''}
            ariaLabel="Confirm Password"
          />
        </div>

        {submitError && (
          <p className={styles.submitError} role="alert">
            {submitError}
          </p>
        )}

        <button className={styles.submitButton} type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'Отправка...' : 'Продолжить'}
          <span aria-hidden="true">→</span>
        </button>
      </form>

      {onLogin && (
        <div className={styles.footer}>
          Уже есть аккаунт?{' '}
          <button
            className={styles.loginLink}
            type="button"
            onClick={onLogin}
            disabled={isSubmitting}
          >
            Войти
          </button>
        </div>
      )}
    </section>
  );
}
