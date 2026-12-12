/**
 * Поддерживаемые языки интерфейса.
 *
 * Идентификаторы языков намеренно отделены от локалей Intl.
 */
export const SUPPORTED_LANGUAGES = Object.freeze(["ru", "en"]);

export const DEFAULT_LANGUAGE = "ru";

export const LANGUAGE_STORAGE_KEY = "pfms.language";

export const LANGUAGE_TO_LOCALE = Object.freeze({
  ru: "ru-RU",
  en: "en-US",
});

/**
 * Проверяет, поддерживается ли идентификатор языка.
 *
 * @param {string} language - Идентификатор языка.
 * @returns {boolean} true, если язык поддерживается.
 *
 * @example
 * isSupportedLanguage("ru"); // true
 */
export function isSupportedLanguage(language) {
  return SUPPORTED_LANGUAGES.includes(language);
}

/**
 * Нормализует региональный идентификатор языка.
 *
 * @param {string} language - Идентификатор языка браузера.
 * @returns {string|null} Нормализованный язык или null.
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
