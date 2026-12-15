import { useEffect, useId, useRef } from 'react';

import styles from './PinCodeInput.module.scss';

const DEFAULT_LENGTH = 4;

/**
 * Переиспользуемый компонент ввода PIN-кода.
 *
 * Не содержит бизнес-логики регистрации, авторизации
 * или восстановления PIN.
 */
export function PinCodeInput({
  value = '',
  onChange,
  onComplete,
  disabled = false,
  status = 'normal',
  errorMessage = '',
  onBlur,
  autoFocus = false,
  ariaLabel = 'PIN',
}) {
  const inputRefs = useRef([]);
  const generatedId = useId();

  const normalizedValue = String(value).replace(/\D/g, '').slice(0, DEFAULT_LENGTH);

  const digits = Array.from({ length: DEFAULT_LENGTH }, (_, index) => normalizedValue[index] ?? '');

  useEffect(() => {
    if (autoFocus && !disabled) {
      inputRefs.current[0]?.focus();
    }
  }, [autoFocus, disabled]);

  const updateValue = (startIndex, input) => {
    const enteredDigits = input.replace(/\D/g, '');

    if (!enteredDigits) {
      return;
    }

    const nextDigits = [...digits];

    enteredDigits
      .slice(0, DEFAULT_LENGTH - startIndex)
      .split('')
      .forEach((digit, offset) => {
        nextDigits[startIndex + offset] = digit;
      });

    const nextValue = nextDigits.join('');

    onChange(nextValue);

    const nextEmptyIndex = nextDigits.findIndex((digit, index) => !digit && index >= startIndex);

    if (nextEmptyIndex !== -1) {
      inputRefs.current[nextEmptyIndex]?.focus();
    } else {
      inputRefs.current[DEFAULT_LENGTH - 1]?.focus();
    }

    if (nextValue.length === DEFAULT_LENGTH) {
      onComplete?.(nextValue);
    }
  };

  const handleChange = (index, event) => {
    const input = event.target.value;

    // Нативное удаление цифры через Backspace.
    if (input === '') {
      const nextDigits = [...digits];
      nextDigits[index] = '';

      onChange(nextDigits.join(''));
      return;
    }

    updateValue(index, input);
  };

  const handleKeyDown = (index, event) => {
    if (event.key === 'Backspace' && !digits[index] && index > 0) {
      event.preventDefault();

      const nextDigits = [...digits];
      nextDigits[index - 1] = '';

      onChange(nextDigits.join(''));
      inputRefs.current[index - 1]?.focus();

      return;
    }

    if (event.key === 'ArrowLeft' && index > 0) {
      event.preventDefault();
      inputRefs.current[index - 1]?.focus();
    }

    if (event.key === 'ArrowRight' && index < DEFAULT_LENGTH - 1) {
      event.preventDefault();
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (index, event) => {
    event.preventDefault();

    const pastedText = event.clipboardData.getData('text');

    updateValue(index, pastedText);
  };

  const containerClassName = [styles.container, styles[status]].filter(Boolean).join(' ');

  const errorId = errorMessage ? `${generatedId}-error` : undefined;

  return (
    <div
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          onBlur?.();
        }
      }}
    >
      <div className={containerClassName} role="group" aria-label={ariaLabel}>
        {digits.map((digit, index) => (
          <input
            key={index}
            ref={(element) => {
              inputRefs.current[index] = element;
            }}
            id={`${generatedId}-${index}`}
            className={[styles.input, digit ? styles.filled : ''].filter(Boolean).join(' ')}
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={DEFAULT_LENGTH}
            autoComplete="off"
            value={digit}
            disabled={disabled}
            aria-label={`${ariaLabel}, digit ${index + 1} of ${DEFAULT_LENGTH}`}
            aria-invalid={status === 'error'}
            aria-describedby={errorId}
            onChange={(event) => handleChange(index, event)}
            onKeyDown={(event) => handleKeyDown(index, event)}
            onPaste={(event) => handlePaste(index, event)}
          />
        ))}
      </div>

      {errorMessage && (
        <p id={errorId} className={styles.errorMessage} role="alert">
          {errorMessage}
        </p>
      )}
    </div>
  );
}
