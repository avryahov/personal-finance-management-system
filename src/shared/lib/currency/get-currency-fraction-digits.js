/**
 * Returns the number of fraction digits used by a currency.
 *
 * The result is provided by Intl and depends on the currency code,
 * not on the active application language or regional locale.
 *
 * This function does not validate currency membership in the application's
 * business currency catalog.
 *
 * @param {string} currency - Currency code.
 * @returns {number} Number of fraction digits.
 * @throws {TypeError} If currency is not a non-empty string.
 * @throws {RangeError} If currency cannot be used by Intl.
 *
 * @example
 * getCurrencyFractionDigits('USD'); // 2
 * getCurrencyFractionDigits('JPY'); // 0
 * getCurrencyFractionDigits('KWD'); // 3
 */
export function getCurrencyFractionDigits(currency) {
  if (typeof currency !== "string" || !currency.trim()) {
    throw new TypeError("Currency must be a non-empty string.");
  }

  const normalizedCurrency = currency.trim().toUpperCase();

  return new Intl.NumberFormat("en", {
    style: "currency",
    currency: normalizedCurrency,
  }).resolvedOptions().maximumFractionDigits;
}
