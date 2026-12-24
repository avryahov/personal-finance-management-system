import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Input } from '../../input';
import styles from './PasswordInput.module.scss';

/**
 * Поле ввода пароля на основе общего Input.
 * Дополнительно предоставляет переключение видимости.
 */
export function PasswordInput({
  value = '',
  onChange,
  id,
  name,
  placeholder = '',
  autoComplete = 'current-password',
  disabled = false,
  status = 'normal',
  errorMessage = '',
  onBlur,
  autoFocus = false,
  ariaLabel,
}) {
  const { t } = useTranslation();
  const [isVisible, setIsVisible] = useState(false);

  const toggleVisibility = () => {
    setIsVisible((current) => !current);
  };

  return (
    <Input
      id={id}
      name={name}
      type={isVisible ? 'text' : 'password'}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      autoComplete={autoComplete}
      autoFocus={autoFocus}
      disabled={disabled}
      status={status}
      errorMessage={errorMessage}
      onBlur={onBlur}
      ariaLabel={ariaLabel || t('passwordInput.fieldLabel')}
      rightAdornment={
        <button
          className={styles.visibilityButton}
          type="button"
          onClick={toggleVisibility}
          disabled={disabled}
          aria-label={isVisible ? t('passwordInput.hidePassword') : t('passwordInput.showPassword')}
          aria-pressed={isVisible}
        >
          <i className={`fa-solid ${isVisible ? 'fa-eye-slash' : 'fa-eye'}`} aria-hidden="true" />
        </button>
      }
    />
  );
}
