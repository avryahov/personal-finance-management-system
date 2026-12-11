import { getRegionalLocale } from "./../../config/formatting-preferences.js";

/**
 * Formats a calendar date without applying the user's time zone.
 *
 * The input must be an ISO calendar date in YYYY-MM-DD format.
 * The date is interpreted as a calendar value, not as a timestamp.
 *
 * @param {string} date - Calendar date in YYYY-MM-DD format.
 * @param {Intl.DateTimeFormatOptions} [options] - Intl date formatting options.
 * @returns {string} Localized calendar date.
 * @throws {TypeError} If date is not a string or has an invalid format.
 * @throws {RangeError} If the calendar date or formatting options are invalid.
 *
 * @example
 * formatDate("2026-12-11"); // "Dec 11, 2026" with locale "en-US".
 *
 * @example
 * formatDate("2026-12-11", { month: "long" });
 * // "December 11, 2026" with locale "en-US".
 */
export function formatDate(date, options = {}) {
  if (typeof date !== "string") {
    throw new TypeError("Date must be a string in YYYY-MM-DD format.");
  }

  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);

  if (!match) {
    throw new TypeError("Date must use the YYYY-MM-DD format.");
  }

  const [, year, month, day] = match;
  const calendarDate = new Date(0);

  calendarDate.setUTCHours(0, 0, 0, 0);
  calendarDate.setUTCFullYear(Number(year), Number(month) - 1, Number(day));

  if (
    calendarDate.getUTCFullYear() !== Number(year) ||
    calendarDate.getUTCMonth() !== Number(month) - 1 ||
    calendarDate.getUTCDate() !== Number(day)
  ) {
    throw new RangeError(`Invalid calendar date: "${date}".`);
  }

  return new Intl.DateTimeFormat(getRegionalLocale(), {
    year: "numeric",
    month: "short",
    day: "numeric",
    ...options,
    timeZone: "UTC",
  }).format(calendarDate);
}
