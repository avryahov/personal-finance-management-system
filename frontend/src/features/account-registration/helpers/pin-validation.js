const PIN_PATTERN = /^\d{4}$/;

/**
 * Проверяет, что PIN состоит ровно из четырёх цифр.
 *
 * @param {string} pin - Проверяемое значение.
 * @returns {boolean} Результат проверки.
 */
export function isValidPin(pin) {
  return typeof pin === 'string' && PIN_PATTERN.test(pin);
}

/**
 * Проверяет заполненность и совпадение PIN при подтверждении.
 *
 * @param {string} pin - Первоначально созданный PIN.
 * @param {string} confirmation - Повторно введённый PIN.
 * @returns {string|null} Ключ ошибки или null при успешной проверке.
 */
export function validatePinConfirmation(pin, confirmation) {
  if (!isValidPin(confirmation)) {
    return 'registration.validation.pinRequired';
  }

  if (pin !== confirmation) {
    return 'registration.validation.pinMismatch';
  }

  return null;
}
