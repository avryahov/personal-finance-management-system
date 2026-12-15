import { useTranslation } from 'react-i18next';

import { PinCodeInput } from '../../../../shared/ui/pin-code-input';

import styles from './create-pin-step.module.scss';

/**
 * Отображает этап создания четырёхзначного PIN.
 *
 * @param {Object} props - Значение PIN и обработчики ввода.
 * @returns {JSX.Element} Экран создания PIN.
 */
export function CreatePinStep({ value, error, onChange, disabled = false }) {
  const { t } = useTranslation();

  return (
    <div className={styles.content}>
      <PinCodeInput
        value={value}
        onChange={onChange}
        disabled={disabled}
        autoFocus
        ariaLabel={t('registration.fields.pin')}
        error={error ? t(error) : ''}
      />

      <p className={styles.caption}>{t('registration.pinHint')}</p>
    </div>
  );
}
