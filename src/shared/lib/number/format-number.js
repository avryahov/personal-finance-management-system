import { getRegionalLocale } from "./../../config/formatting-preferences.js";

/**
 * Форматирует число с учётом региональной локали пользователя.
 *
 * Региональная локаль не зависит от языка интерфейса приложения.
 * Параметры форматирования соответствуют API Intl.NumberFormat.
 *
 * @param {number} value - Конечное числовое значение для форматирования.
 * @param {Intl.NumberFormatOptions} [options] - Параметры форматирования числа.
 * @returns {string} Локализованное число.
 * @throws {TypeError} Если value не является числом или параметры некорректны.
 * @throws {RangeError} Если value не является конечным значением
 * или параметры форматирования некорректны.
 *
 * @example
 * // With regional locale "en-US":
 * formatNumber(1234567.89); // "1,234,567.89"
 *
 * @example
 * // With regional locale "en-US":
 * formatNumber(1234.5, {
 *   minimumFractionDigits: 2,
 *   maximumFractionDigits: 2,
 * }); // "1,234.50"
 *
 * @example
 * // With regional locale "en-US":
 * formatNumber(0.125, {
 *   style: "percent",
 *   maximumFractionDigits: 1,
 * }); // "12.5%"
 */
export function formatNumber(value, options = {}) {
  if (typeof value !== "number") {
    throw new TypeError("Value must be a number.");
  }

  if (!Number.isFinite(value)) {
    throw new RangeError("Value must be a finite number.");
  }

  if (
    options === null ||
    typeof options !== "object" ||
    Array.isArray(options)
  ) {
    throw new TypeError("Formatting options must be an object.");
  }

  return new Intl.NumberFormat(getRegionalLocale(), options).format(value);
}
