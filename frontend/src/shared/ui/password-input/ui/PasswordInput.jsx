import { useId, useState } from 'react';
import { useTranslation } from 'react-i18next';

import styles from './PasswordInput.module.scss';

/**
 * Предоставляет управляемое поле ввода пароля с возможностью переключения видимости.
 *
 * Поддерживает визуальные состояния, блокировку ввода и отображение сообщения
 * об ошибке с доступной для вспомогательных технологий связью с полем.
 *
 * @param {Object} props - Свойства компонента.
 * @param {string} [props.value=''] - Текущее значение пароля.
 * @param {(value: string) => void} props.onChange - Обработчик изменения значения пароля.
 * @param {string} [props.id] - Идентификатор поля ввода.
 * @param {string} [props.name] - Имя поля для отправки формы.
 * @param {string} [props.placeholder=''] - Текст подсказки внутри поля.
 * @param {string} [props.autoComplete='current-password'] - Значение атрибута автозаполнения.
 * @param {boolean} [props.disabled=false] - Запрещает ввод и переключение видимости пароля.
 * @param {string} [props.status='normal'] - Визуальное состояние поля.
 * @param {string} [props.errorMessage=''] - Сообщение об ошибке под полем.
 * @param {boolean} [props.autoFocus=false] - Устанавливает фокус на поле после отображения.
 * @param {string} [props.ariaLabel] - Доступное имя поля ввода.
 * @returns {JSX.Element} Поле ввода пароля с кнопкой переключения видимости.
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

  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = errorMessage ? `${generatedId}-error` : undefined;

  const [isVisible, setIsVisible] = useState(false);

  const inputClassName = [styles.input, styles[status]].filter(Boolean).join(' ');

  const toggleVisibility = () => {
    setIsVisible((current) => !current);
  };

  return (
    <div className={styles.wrapper}>
      <div className={styles.inputWrapper}>
        <input
          id={inputId}
          name={name}
          className={inputClassName}
          type={isVisible ? 'text' : 'password'}
          value={value}
          placeholder={placeholder}
          autoComplete={autoComplete}
          autoFocus={autoFocus}
          disabled={disabled}
          aria-label={ariaLabel || t('passwordInput.fieldLabel')}
          aria-invalid={status === 'error'}
          aria-describedby={errorId}
          onChange={(event) => onChange(event.target.value)}
          onBlur={onBlur}
        />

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
      </div>

      {errorMessage && (
        <p id={errorId} className={styles.errorMessage} role="alert">
          {errorMessage}
        </p>
      )}
    </div>
  );
}
