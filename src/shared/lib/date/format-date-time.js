import {
  getRegionalLocale,
  getTimeZone,
} from "./../../config/formatting-preferences.js";

/**
 * Checks whether an ISO date portion represents a valid calendar date.
 *
 * @param {string} date - Date portion in YYYY-MM-DD format.
 * @returns {boolean} Whether the calendar date is valid.
 */
function isValidCalendarDate(date) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);

  if (!match) {
    return false;
  }

  const [, year, month, day] = match;
  const calendarDate = new Date(0);

  calendarDate.setUTCHours(0, 0, 0, 0);
  calendarDate.setUTCFullYear(Number(year), Number(month) - 1, Number(day));

  return (
    calendarDate.getUTCFullYear() === Number(year) &&
    calendarDate.getUTCMonth() === Number(month) - 1 &&
    calendarDate.getUTCDate() === Number(day)
  );
}

/**
 * Converts a supported date-time input into a valid Date instance.
 *
 * @param {Date|number|string} value - Date instance, Unix timestamp in milliseconds,
 * or ISO 8601 date-time string with an explicit time zone.
 * @returns {Date} Valid Date instance.
 * @throws {TypeError} If the input type or string format is invalid.
 * @throws {RangeError} If the supplied date-time is invalid.
 */
function normalizeDateTime(value) {
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) {
      throw new RangeError("Date-time must be a valid date.");
    }

    return value;
  }

  if (typeof value === "number") {
    const date = new Date(value);

    if (!Number.isFinite(value) || Number.isNaN(date.getTime())) {
      throw new RangeError("Timestamp must be a valid number of milliseconds.");
    }

    return date;
  }

  if (typeof value !== "string") {
    throw new TypeError(
      "Date-time must be a Date, a timestamp in milliseconds, or an ISO 8601 string.",
    );
  }

  const match =
    /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{1,9}))?)?(Z|[+-]\d{2}:\d{2})$/i.exec(
      value,
    );

  if (!match) {
    throw new TypeError(
      "Date-time string must be ISO 8601 and include an explicit time zone.",
    );
  }

  if (!isValidCalendarDate(match[1])) {
    throw new RangeError(`Invalid calendar date in date-time: "${value}".`);
  }

  const timestamp = Date.parse(value);

  if (Number.isNaN(timestamp)) {
    throw new RangeError(`Invalid date-time: "${value}".`);
  }

  return new Date(timestamp);
}

/**
 * Formats a date-time value in the user's selected time zone.
 *
 * String inputs must use ISO 8601 and include an explicit time zone.
 * Numeric inputs are Unix timestamps in milliseconds.
 *
 * @param {Date|number|string} dateTime - Date-time value.
 * @param {Intl.DateTimeFormatOptions} [options] - Intl date and time formatting options.
 * @returns {string} Localized date and time.
 * @throws {TypeError} If the input type or string format is invalid.
 * @throws {RangeError} If the date-time, locale, time zone, or formatting options are invalid.
 *
 * @example
 * // With locale "en-US" and time zone "UTC":
 * formatDateTime("2026-12-11T21:30:00Z");
 * // "Dec 11, 2026, 9:30 PM".
 *
 * @example
 * // With locale "en-US" and time zone "Europe/Amsterdam":
 * formatDateTime("2026-12-11T21:30:00Z");
 * // "Dec 11, 2026, 10:30 PM".
 */
export function formatDateTime(dateTime, options = {}) {
  const date = normalizeDateTime(dateTime);

  return new Intl.DateTimeFormat(getRegionalLocale(), {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    ...options,
    timeZone: getTimeZone(),
  }).format(date);
}
