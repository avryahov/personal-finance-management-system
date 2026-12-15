import { useId } from 'react';

import styles from './Input.module.scss';

/**
 * Универсальное управляемое поле ввода.
 *
 * Используется как общая основа для текстовых полей,
 * email, поиска, фильтров и специализированных полей.
 *
 * @param {Object} props
 * @param {string} [props.value='']
 * @param {(value: string) => void} [props.onChange]
 * @param {string} [props.type='text']
 * @param {string} [props.status='normal']
 * @param {string} [props.errorMessage='']
 * @param {React.ReactNode} [props.rightAdornment]
 * @returns {JSX.Element}
 */
export function Input({
  value = '',
  onChange,
  id,
  name,
  type = 'text',
  placeholder = '',
  autoComplete,
  disabled = false,
  status = 'normal',
  errorMessage = '',
  onBlur,
  autoFocus = false,
  ariaLabel,
  ariaDescribedBy,
  rightAdornment,
  className = '',
  wrapperClassName = '',
  ...nativeProps
}) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = errorMessage ? `${generatedId}-error` : undefined;

  const inputClassName = [
    styles.input,
    styles[status] || '',
    rightAdornment ? styles.withRightAdornment : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const wrapperClasses = [styles.wrapper, wrapperClassName].filter(Boolean).join(' ');

  return (
    <div className={wrapperClasses}>
      <div className={styles.control}>
        <input
          {...nativeProps}
          id={inputId}
          name={name}
          className={inputClassName}
          type={type}
          value={value}
          placeholder={placeholder}
          autoComplete={autoComplete}
          autoFocus={autoFocus}
          disabled={disabled}
          aria-label={ariaLabel}
          aria-invalid={status === 'error'}
          aria-describedby={ariaDescribedBy || errorId}
          onChange={(event) => onChange?.(event.target.value)}
          onBlur={onBlur}
        />

        {rightAdornment && <span className={styles.rightAdornment}>{rightAdornment}</span>}
      </div>

      {errorMessage && (
        <p id={errorId} className={styles.errorMessage} role="alert">
          {errorMessage}
        </p>
      )}
    </div>
  );
}
