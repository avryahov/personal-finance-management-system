import {
  getRegionalLocale,
  getTimeZone,
} from "./../../config/formatting-preferences.js";

/**
 * Проверяет, является ли часть даты ISO корректной календарной датой.
 *
 * @param {string} date - Часть даты в формате YYYY-MM-DD.
 * @returns {boolean} Признак корректной календарной даты.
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
 * Преобразует поддерживаемое входное значение даты и времени
 * в корректный экземпляр Date.
 *
 * @param {Date|number|string} value - Экземпляр Date, отметка времени Unix
 * в миллисекундах или строка даты и времени ISO 8601
 * с явно указанным часовым поясом.
 * @returns {Date} Корректный экземпляр Date.
 * @throws {TypeError} Если тип входного значения или формат строки некорректны.
 * @throws {RangeError} Если переданные дата и время некорректны.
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
 * Форматирует значение даты и времени в выбранном пользователем часовом поясе.
 *
 * Строковые значения должны соответствовать ISO 8601
 * и содержать явный часовой пояс.
 * Числовые значения — это отметки времени Unix в миллисекундах.
 *
 * @param {Date|number|string} dateTime - Значение даты и времени.
 * @param {Intl.DateTimeFormatOptions} [options] - Параметры форматирования
 * даты и времени Intl.
 * @returns {string} Локализованные дата и время.
 * @throws {TypeError} Если тип входного значения или формат строки некорректны.
 * @throws {RangeError} Если дата и время, локаль, часовой пояс
 * или параметры форматирования некорректны.
 *
 * @example
 * // При локали "en-US" и часовом поясе "UTC":
 * formatDateTime("2026-12-11T21:30:00Z");
 * // "Dec 11, 2026, 9:30 PM".
 *
 * @example
 * // При локали "en-US" и часовом поясе "Europe/Amsterdam":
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
