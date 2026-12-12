import { getRegionalLocale } from "./../../config/formatting-preferences.js";

/**
 * Форматирует календарную дату без применения часового пояса пользователя.
 *
 * Входное значение должно быть календарной датой ISO в формате YYYY-MM-DD.
 * Дата интерпретируется как календарное значение, а не как отметка времени.
 *
 * @param {string} date - Календарная дата в формате YYYY-MM-DD.
 * @param {Intl.DateTimeFormatOptions} [options] - Параметры форматирования даты Intl.
 * @returns {string} Локализованная календарная дата.
 * @throws {TypeError} Если date не является строкой или имеет некорректный формат.
 * @throws {RangeError} Если календарная дата или параметры форматирования некорректны.
 *
 * @example
 * formatDate("2026-12-11"); // "Dec 11, 2026" при локали "en-US".
 *
 * @example
 * formatDate("2026-12-11", { month: "long" });
 * // "December 11, 2026" при локали "en-US".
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
