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

/**
 * Управляет единым сценарием трёхэтапной регистрации.
 *
 * Hook хранит общие данные, ошибки и текущий этап. UI-компоненты
 * этапов получают только необходимые им значения и обработчики.
 *
 * @param {Object} options - Параметры сценария.
 * @param {Function} options.onSubmit - Завершение регистрации.
 * @param {Function} [options.onLogin] - Переход к экрану входа.
 * @returns {Object} Состояние и действия сценария регистрации.
 */
export function useRegistrationForm({ onSubmit, onLogin } = {}) {
  const [values, setValues] = useState(INITIAL_VALUES);
  const [step, setStep] = useState(1);
  const [errors, setErrors] = useState({});
  const [pinError, setPinError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const updateField = useCallback((name, value) => {
    setValues((current) => ({
      ...current,
      [name]: value,
    }));

    setErrors((current) => {
      if (!current[name]) return current;

      const next = { ...current };
      delete next[name];

      return next;
    });

    setSubmitError('');
  }, []);

  const updatePin = useCallback((name, value) => {
    const pin = String(value).replace(/\D/g, '').slice(0, 4);

    setValues((current) => ({
      ...current,
      [name]: pin,
    }));

    setPinError('');
    setSubmitError('');
  }, []);

  const handleBack = useCallback(() => {
    if (isSubmitting || step === 1) return;

    setStep((current) => current - 1);
    setPinError('');
    setSubmitError('');

    if (step === 3) {
      setValues((current) => ({
        ...current,
        confirmPin: '',
      }));
    }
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

      if (step !== 3) return;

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
    updateField,
    updatePin,
    handleBack,
    handleSubmit,
    handleLogin,
  };
}
