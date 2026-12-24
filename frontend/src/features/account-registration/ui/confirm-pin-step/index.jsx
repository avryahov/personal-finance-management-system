import { useTranslation } from 'react-i18next';

import { PinCodeInput } from '../../../../shared/ui/pin-code-input';

import styles from './confirm-pin-step.module.scss';

/**
 * Отображает этап повторного ввода PIN.
 *
 * @param {Object} props - Значение подтверждения и обработчики ввода.
 * @returns {JSX.Element} Экран подтверждения PIN.
 */
export function ConfirmPinStep({ value, error, onChange, onBlur, disabled = false }) {
  const { t } = useTranslation();

  return (
    <div className={styles.content}>
      <PinCodeInput
        value={value}
        onChange={onChange}
        disabled={disabled}
        onBlur={onBlur}
        autoFocus
        ariaLabel={t('registration.fields.confirmPin')}
        status={error ? 'error' : 'normal'}
        errorMessage={error ? t(error) : ''}
      />

      <p className={styles.caption}>{t('registration.confirmPinHint')}</p>
    </div>
  );
}
