/**
 * Supported interface languages.
 *
 * Language identifiers are intentionally separated from Intl locales.
 */
export const SUPPORTED_LANGUAGES = Object.freeze(["ru", "en"]);

export const DEFAULT_LANGUAGE = "ru";

export const LANGUAGE_STORAGE_KEY = "pfms.language";

export const LANGUAGE_TO_LOCALE = Object.freeze({
  ru: "ru-RU",
  en: "en-US",
});

/**
 * Checks whether a language identifier is supported.
 *
 * @param {string} language - Language identifier.
 * @returns {boolean} True when supported.
 *
 * @example
 * isSupportedLanguage("ru"); // true
 */
export function isSupportedLanguage(language) {
  return SUPPORTED_LANGUAGES.includes(language);
}

/**
 * Normalizes a regional language identifier.
 *
 * @param {string} language - Browser language identifier.
 * @returns {string|null} Normalized language or null.
 *
 * @example
 * normalizeLanguageCode("ru-RU"); // "ru"
 */
export function normalizeLanguageCode(language) {
  if (typeof language !== "string") {
    return null;
  }

  const normalizedLanguage = language.trim().toLowerCase();

  if (!normalizedLanguage) {
    return null;
  }

  const [languageCode] = normalizedLanguage.split(/[-_]/);

  return languageCode || null;
}
