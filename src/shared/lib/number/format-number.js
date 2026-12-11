import { getRegionalLocale } from "./../../config/formatting-preferences.js";

/**
 * Formats a number using the user's regional locale.
 *
 * The regional locale is independent of the application interface language.
 * Formatting options follow the Intl.NumberFormat API.
 *
 * @param {number} value - Finite numeric value to format.
 * @param {Intl.NumberFormatOptions} [options] - Number formatting options.
 * @returns {string} Localized number.
 * @throws {TypeError} If value is not a number or options are invalid.
 * @throws {RangeError} If value is not finite or formatting options are invalid.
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
