/**
 * Возвращает число знаков дробной части, принятое для валюты.
 *
 * Результат определяется Intl и зависит от кода валюты,
 * а не от активного языка приложения или региональной локали.
 *
 * Функция не проверяет допустимость валюты
 * в бизнес-каталоге валют приложения.
 *
 * @param {string} currency - Код валюты.
 * @returns {number} Число знаков дробной части.
 * @throws {TypeError} Если currency не является непустой строкой.
 * @throws {RangeError} Если валюта не может использоваться в Intl.
 *
 * @example
 * getCurrencyFractionDigits('USD'); // 2
 * getCurrencyFractionDigits('JPY'); // 0
 * getCurrencyFractionDigits('KWD'); // 3
 */
export function getCurrencyFractionDigits(currency) {
  if (typeof currency !== 'string' || !currency.trim()) {
    throw new TypeError('Currency must be a non-empty string.');
  }

  const normalizedCurrency = currency.trim().toUpperCase();

  return new Intl.NumberFormat('en', {
    style: 'currency',
    currency: normalizedCurrency,
  }).resolvedOptions().maximumFractionDigits;
}
