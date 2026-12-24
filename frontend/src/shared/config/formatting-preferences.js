const REGIONAL_LOCALE_STORAGE_KEY = 'pfms.regionalLocale';
const TIME_ZONE_STORAGE_KEY = 'pfms.timeZone';

/**
 * Проверяет и приводит идентификатор локали Intl к каноническому виду.
 *
 * @param {string} locale - Идентификатор локали.
 * @returns {string} Канонический идентификатор локали.
 * @throws {TypeError} Если locale не является строкой.
 * @throws {RangeError} Если локаль некорректна.
 */
function normalizeLocale(locale) {
  if (typeof locale !== 'string' || !locale.trim()) {
    throw new TypeError('Regional locale must be a non-empty string.');
  }

  try {
    return Intl.getCanonicalLocales(locale.trim())[0];
  } catch {
    throw new RangeError(`Invalid regional locale: "${locale}".`);
  }
}

/**
 * Проверяет и приводит идентификатор часового пояса IANA к каноническому виду.
 *
 * @param {string} timeZone - Идентификатор часового пояса.
 * @returns {string} Канонический идентификатор часового пояса.
 * @throws {TypeError} Если timeZone не является строкой.
 * @throws {RangeError} Если часовой пояс некорректен.
 */
function normalizeTimeZone(timeZone) {
  if (typeof timeZone !== 'string' || !timeZone.trim()) {
    throw new TypeError('Time zone must be a non-empty string.');
  }

  try {
    return new Intl.DateTimeFormat('en', {
      timeZone: timeZone.trim(),
    }).resolvedOptions().timeZone;
  } catch {
    throw new RangeError(`Invalid time zone: "${timeZone}".`);
  }
}

/**
 * Читает настройку из хранилища браузера.
 *
 * Недоступное хранилище браузера трактуется как отсутствие настройки.
 *
 * @param {string} key - Ключ хранилища.
 * @returns {string|null} Сохранённое значение или null.
 */
function readPreference(key) {
  if (typeof window === 'undefined') {
    return null;
  }

  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

/**
 * Сохраняет настройку в хранилище браузера.
 *
 * @param {string} key - Ключ хранилища.
 * @param {string} value - Проверенное значение настройки.
 * @returns {boolean} Признак успешного сохранения значения.
 */
function savePreference(key, value) {
  if (typeof window === 'undefined') {
    return false;
  }

  try {
    window.localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

/**
 * Возвращает системную региональную локаль браузера.
 *
 * @returns {string} Каноническая системная локаль.
 */
function getSystemRegionalLocale() {
  return normalizeLocale(new Intl.DateTimeFormat().resolvedOptions().locale);
}

/**
 * Возвращает системный часовой пояс браузера.
 *
 * @returns {string} Канонический системный часовой пояс.
 */
function getSystemTimeZone() {
  const timeZone = new Intl.DateTimeFormat().resolvedOptions().timeZone;

  if (!timeZone) {
    throw new RangeError('The system time zone is unavailable.');
  }

  return normalizeTimeZone(timeZone);
}

/**
 * Возвращает региональную локаль, выбранную пользователем.
 *
 * Сначала используется явно сохранённая настройка,
 * иначе — системная локаль.
 * Некорректное сохранённое значение не заменяется молча.
 *
 * @returns {string} Региональная локаль.
 * @throws {RangeError} Если сохранённая локаль некорректна.
 *
 * @example
 * getRegionalLocale();
 * // "en-GB", если локаль выбрана явно, иначе системная локаль.
 */
export function getRegionalLocale() {
  const storedLocale = readPreference(REGIONAL_LOCALE_STORAGE_KEY);

  if (storedLocale !== null) {
    return normalizeLocale(storedLocale);
  }

  return getSystemRegionalLocale();
}

/**
 * Сохраняет региональную локаль, выбранную пользователем.
 *
 * @param {string} locale - Идентификатор локали.
 * @returns {boolean} Признак сохранения настройки.
 * @throws {TypeError} Если locale не является непустой строкой.
 * @throws {RangeError} Если локаль некорректна.
 *
 * @example
 * setRegionalLocale('en-GB');
 * // true, если хранилище браузера доступно.
 */
export function setRegionalLocale(locale) {
  const normalizedLocale = normalizeLocale(locale);

  return savePreference(REGIONAL_LOCALE_STORAGE_KEY, normalizedLocale);
}

/**
 * Возвращает часовой пояс, выбранный пользователем.
 *
 * Сначала используется явно сохранённая настройка,
 * иначе — системный часовой пояс.
 * Некорректное сохранённое значение не заменяется молча.
 *
 * @returns {string} Идентификатор часового пояса IANA.
 * @throws {RangeError} Если сохранённый часовой пояс некорректен.
 *
 * @example
 * getTimeZone();
 * // "Europe/Amsterdam", если часовой пояс выбран явно.
 */
export function getTimeZone() {
  const storedTimeZone = readPreference(TIME_ZONE_STORAGE_KEY);

  if (storedTimeZone !== null) {
    return normalizeTimeZone(storedTimeZone);
  }

  return getSystemTimeZone();
}

/**
 * Сохраняет часовой пояс, выбранный пользователем.
 *
 * @param {string} timeZone - Идентификатор часового пояса IANA.
 * @returns {boolean} Признак сохранения настройки.
 * @throws {TypeError} Если timeZone не является непустой строкой.
 * @throws {RangeError} Если часовой пояс некорректен.
 *
 * @example
 * setTimeZone('Europe/Amsterdam');
 * // true, если хранилище браузера доступно.
 */
export function setTimeZone(timeZone) {
  const normalizedTimeZone = normalizeTimeZone(timeZone);

  return savePreference(TIME_ZONE_STORAGE_KEY, normalizedTimeZone);
}
