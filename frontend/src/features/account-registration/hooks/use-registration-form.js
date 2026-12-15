import { useCallback, useState } from 'react';

import { validateRegistration } from '../helpers/registration-validation';
import { isValidPin, validatePinConfirmation } from '../helpers/pin-validation';

const INITIAL_VALUES = {
  login: '',
  email: '',
  password: '',
  confirmPassword: '',
  pin: '',
  confirmPin: '',
};

export function useRegistrationForm({ onSubmit, onLogin } = {}) {
  const [values, setValues] = useState(INITIAL_VALUES);
  const [step, setStep] = useState(1);
  const [errors, setErrors] = useState({});
  const [pinError, setPinError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Валидность рассчитывается всегда, независимо от показа ошибок.
  const registrationErrors = validateRegistration(values);

  const canContinue =
    step === 1
      ? Object.keys(registrationErrors).length === 0
      : step === 2
        ? isValidPin(values.pin)
        : step === 3
          ? validatePinConfirmation(values.pin, values.confirmPin) === null
          : false;

  // При наборе не валидируем промежуточное значение.
  // Снимаем устаревшую ошибку; проверка будет на blur или submit.
  const updateField = useCallback((name, value) => {
    setValues((current) => ({ ...current, [name]: value }));

    setErrors((current) => {
      const next = { ...current };
      delete next[name];

      // Если меняется исходный пароль, старое сообщение о несовпадении
      // подтверждения также перестаёт быть актуальным до следующего blur.
      if (name === 'password') {
        delete next.confirmPassword;
      }

      return next;
    });

    setSubmitError('');
  }, []);

  // Проверяем только поле, из которого пользователь ушёл.
  // Пустое поле при обычном blur не ругается.
  const blurField = useCallback(
    (name) => {
      const value = values[name];

      if (typeof value !== 'string' || value.trim() === '') {
        return;
      }

      const currentErrors = validateRegistration(values);
      const fieldError = currentErrors[name];

      setErrors((current) => {
        const next = { ...current };

        if (fieldError) {
          next[name] = fieldError;
        } else {
          delete next[name];
        }

        return next;
      });
    },
    [values],
  );

  const updatePin = useCallback((name, value) => {
    const pin = String(value).replace(/\D/g, '').slice(0, 4);

    setValues((current) => ({ ...current, [name]: pin }));
    setPinError('');
    setSubmitError('');
  }, []);

  // Проверка PIN только после ухода фокуса со всей группы ячеек.
  const blurPin = useCallback(
    (name) => {
      const value = values[name];

      if (!value) {
        setPinError('');
        return;
      }

      if (name === 'pin') {
        setPinError(isValidPin(value) ? '' : 'registration.validation.pinRequired');
        return;
      }

      setPinError(validatePinConfirmation(values.pin, value) || '');
    },
    [values],
  );

  const handleBack = useCallback(() => {
    if (isSubmitting || step === 1) return;

    setStep((current) => current - 1);
    setPinError('');
    setSubmitError('');
  }, [isSubmitting, step]);

  const handleSubmit = useCallback(
    async (event) => {
      event?.preventDefault();

      if (isSubmitting) return;

      setSubmitError('');

      if (step === 1) {
        const validationErrors = validateRegistration(values);
        setErrors(validationErrors);

        if (Object.keys(validationErrors).length > 0) return;

        setValues((current) => ({
          ...current,
          login: current.login.trim(),
          email: current.email.trim(),
        }));

        setStep(2);
        return;
      }

      if (step === 2) {
        if (!isValidPin(values.pin)) {
          setPinError('registration.validation.pinRequired');
          return;
        }

        setPinError('');
        setStep(3);
        return;
      }

      if (step === 3) {
        const confirmationError = validatePinConfirmation(values.pin, values.confirmPin);

        if (confirmationError) {
          setPinError(confirmationError);

          setValues((current) => ({
            ...current,
            confirmPin: '',
          }));

          return;
        }

        if (typeof onSubmit !== 'function') return;

        setIsSubmitting(true);

        try {
          await onSubmit({
            login: values.login.trim(),
            email: values.email.trim(),
            password: values.password,
            pin: values.pin,
          });
        } catch {
          setSubmitError('registration.submitError');
        } finally {
          setIsSubmitting(false);
        }
      }
    },
    [isSubmitting, onSubmit, step, values],
  );

  const handleLogin = useCallback(() => {
    if (!isSubmitting) onLogin?.();
  }, [isSubmitting, onLogin]);

  return {
    values,
    step,
    errors,
    pinError,
    submitError,
    isSubmitting,
    canContinue,
    updateField,
    blurField,
    updatePin,
    blurPin,
    handleBack,
    handleSubmit,
    handleLogin,
  };
}
