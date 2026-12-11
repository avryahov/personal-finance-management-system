const REGIONAL_LOCALE_STORAGE_KEY = "pfms.regionalLocale";
const TIME_ZONE_STORAGE_KEY = "pfms.timeZone";

/**
 * Validates and canonicalizes an Intl locale identifier.
 *
 * @param {string} locale - Locale identifier.
 * @returns {string} Canonical locale identifier.
 * @throws {TypeError} If locale is not a string.
 * @throws {RangeError} If locale is invalid.
 */
function normalizeLocale(locale) {
  if (typeof locale !== "string" || !locale.trim()) {
    throw new TypeError("Regional locale must be a non-empty string.");
  }

  try {
    return Intl.getCanonicalLocales(locale.trim())[0];
  } catch {
    throw new RangeError(`Invalid regional locale: "${locale}".`);
  }
}

/**
 * Validates and canonicalizes an IANA time zone identifier.
 *
 * @param {string} timeZone - Time zone identifier.
 * @returns {string} Canonical time zone identifier.
 * @throws {TypeError} If timeZone is not a string.
 * @throws {RangeError} If timeZone is invalid.
 */
function normalizeTimeZone(timeZone) {
  if (typeof timeZone !== "string" || !timeZone.trim()) {
    throw new TypeError("Time zone must be a non-empty string.");
  }

  try {
    return new Intl.DateTimeFormat("en", {
      timeZone: timeZone.trim(),
    }).resolvedOptions().timeZone;
  } catch {
    throw new RangeError(`Invalid time zone: "${timeZone}".`);
  }
}

/**
 * Reads a preference from browser storage.
 *
 * An unavailable browser storage is treated as an absent preference.
 *
 * @param {string} key - Storage key.
 * @returns {string|null} Stored value or null.
 */
function readPreference(key) {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

/**
 * Saves a preference in browser storage.
 *
 * @param {string} key - Storage key.
 * @param {string} value - Validated preference value.
 * @returns {boolean} Whether the value was saved.
 */
function savePreference(key, value) {
  if (typeof window === "undefined") {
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
 * Returns the browser's system regional locale.
 *
 * @returns {string} Canonical system locale.
 */
function getSystemRegionalLocale() {
  return normalizeLocale(new Intl.DateTimeFormat().resolvedOptions().locale);
}

/**
 * Returns the browser's system time zone.
 *
 * @returns {string} Canonical system time zone.
 */
function getSystemTimeZone() {
  const timeZone = new Intl.DateTimeFormat().resolvedOptions().timeZone;

  if (!timeZone) {
    throw new RangeError("The system time zone is unavailable.");
  }

  return normalizeTimeZone(timeZone);
}

/**
 * Returns the user's regional locale preference.
 *
 * Uses the explicitly saved preference first and the system locale otherwise.
 * An invalid saved value is not silently replaced.
 *
 * @returns {string} Regional locale.
 * @throws {RangeError} If the saved locale is invalid.
 *
 * @example
 * getRegionalLocale();
 * // "en-GB" when explicitly selected, otherwise the system locale.
 */
export function getRegionalLocale() {
  const storedLocale = readPreference(REGIONAL_LOCALE_STORAGE_KEY);

  if (storedLocale !== null) {
    return normalizeLocale(storedLocale);
  }

  return getSystemRegionalLocale();
}

/**
 * Saves the user's regional locale preference.
 *
 * @param {string} locale - Locale identifier.
 * @returns {boolean} Whether the preference was saved.
 * @throws {TypeError} If locale is not a non-empty string.
 * @throws {RangeError} If locale is invalid.
 *
 * @example
 * setRegionalLocale('en-GB');
 * // true when browser storage is available.
 */
export function setRegionalLocale(locale) {
  const normalizedLocale = normalizeLocale(locale);

  return savePreference(REGIONAL_LOCALE_STORAGE_KEY, normalizedLocale);
}

/**
 * Returns the user's time zone preference.
 *
 * Uses the explicitly saved preference first and the system time zone otherwise.
 * An invalid saved value is not silently replaced.
 *
 * @returns {string} IANA time zone identifier.
 * @throws {RangeError} If the saved time zone is invalid.
 *
 * @example
 * getTimeZone();
 * // "Europe/Amsterdam" when explicitly selected.
 */
export function getTimeZone() {
  const storedTimeZone = readPreference(TIME_ZONE_STORAGE_KEY);

  if (storedTimeZone !== null) {
    return normalizeTimeZone(storedTimeZone);
  }

  return getSystemTimeZone();
}

/**
 * Saves the user's time zone preference.
 *
 * @param {string} timeZone - IANA time zone identifier.
 * @returns {boolean} Whether the preference was saved.
 * @throws {TypeError} If timeZone is not a non-empty string.
 * @throws {RangeError} If timeZone is invalid.
 *
 * @example
 * setTimeZone('Europe/Amsterdam');
 * // true when browser storage is available.
 */
export function setTimeZone(timeZone) {
  const normalizedTimeZone = normalizeTimeZone(timeZone);

  return savePreference(TIME_ZONE_STORAGE_KEY, normalizedTimeZone);
}
