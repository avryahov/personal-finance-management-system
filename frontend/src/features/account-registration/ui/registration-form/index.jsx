import { useTranslation } from 'react-i18next';

import { useRegistrationForm } from '../../hooks/use-registration-form';

import { AccountDetailsStep } from '../account-details-step';
import { CreatePinStep } from '../create-pin-step';
import { ConfirmPinStep } from '../confirm-pin-step';

import styles from './registration-form.module.scss';

/**
 * Композиция трёх экранов регистрации внутри одной формы.
 *
 * @param {Object} props - Callback завершения регистрации и перехода ко входу.
 * @param {Function} props.onSubmit - Передача регистрационных данных наружу.
 * @param {Function} [props.onLogin] - Переход к экрану входа.
 * @returns {JSX.Element} Текущий экран визарда регистрации.
 */
export function RegistrationForm({ onSubmit, onLogin }) {
  const { t } = useTranslation();

  const form = useRegistrationForm({ onSubmit, onLogin });

  const stepContent = {
    1: (
      <>
        <h1 className={styles.title}>{t('registration.steps.accountDetails.title')}</h1>

        <p className={styles.description}>{t('registration.steps.accountDetails.description')}</p>

        <AccountDetailsStep
          values={form.values}
          errors={form.errors}
          onChange={form.updateField}
          disabled={form.isSubmitting}
          onBlur={form.blurField}
        />
      </>
    ),

    2: (
      <>
        <h1 className={styles.title}>{t('registration.steps.createPin.title')}</h1>

        <p className={styles.description}>{t('registration.steps.createPin.description')}</p>

        <CreatePinStep
          value={form.values.pin}
          error={form.pinError}
          onChange={(value) => form.updatePin('pin', value)}
          disabled={form.isSubmitting}
          onBlur={() => form.blurPin('pin')}
        />
      </>
    ),

    3: (
      <>
        <h1 className={styles.title}>{t('registration.steps.confirmPin.title')}</h1>

        <p className={styles.description}>{t('registration.steps.confirmPin.description')}</p>

        <ConfirmPinStep
          value={form.values.confirmPin}
          error={form.pinError}
          onChange={(value) => form.updatePin('confirmPin', value)}
          disabled={form.isSubmitting}
          onBlur={() => form.blurPin('confirmPin')}
        />
      </>
    ),
  };

  return (
    <section className={styles.registration}>
      <div
        className={styles.progress}
        role="group"
        aria-label={t('registration.stepLabel', {
          current: form.step,
          total: 3,
        })}
      >
        {[1, 2, 3].map((item) => (
          <span
            key={item}
            className={[
              styles.progressItem,
              item < form.step ? styles.completed : '',
              item === form.step ? styles.active : '',
            ]
              .filter(Boolean)
              .join(' ')}
            aria-current={item === form.step ? 'step' : undefined}
          />
        ))}
      </div>

      <form
        className={styles.form}
        onSubmit={form.handleSubmit}
        noValidate
        aria-busy={form.isSubmitting}
      >
        {stepContent[form.step]}

        {form.submitError && (
          <p className={styles.submitError} role="alert">
            {t(form.submitError)}
          </p>
        )}

        <div className={styles.actions}>
          {form.step > 1 && (
            <button
              className={styles.backButton}
              type="button"
              onClick={form.handleBack}
              disabled={form.isSubmitting}
            >
              {t('actions.back')}
            </button>
          )}

          <button
            className={styles.submitButton}
            type="submit"
            disabled={form.isSubmitting || !form.canContinue}
          >
            {form.isSubmitting
              ? t('registration.submitting')
              : form.step === 3
                ? t('actions.register')
                : t('actions.continue')}
          </button>
        </div>
      </form>

      {form.step === 1 && (
        <div className={styles.footer}>
          <span>{t('registration.alreadyHaveAccount')}</span>

          <button
            className={styles.loginButton}
            type="button"
            onClick={form.handleLogin}
            disabled={form.isSubmitting}
          >
            {t('registration.loginLink')}
          </button>
        </div>
      )}
    </section>
  );
}
