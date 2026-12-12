import {
  DEFAULT_LANGUAGE,
  LANGUAGE_STORAGE_KEY,
  SUPPORTED_LANGUAGES,
  normalizeLanguageCode,
} from "../config/languages.js";

/**
 * Определяет начальный язык приложения.
 *
 * @param {Object} options - Параметры определения языка.
 * @param {string|null} options.storedLanguage - Сохранённый язык.
 * @param {string[]} options.browserLanguages - Языковые предпочтения браузера.
 * @param {string|null} options.browserLanguage - Основной язык браузера.
 * @returns {string} Поддерживаемый язык приложения.
 *
 * @example
 * resolveInitialLanguage({
 *   storedLanguage: null,
 *   browserLanguages: ["en-US"],
 *   browserLanguage: "en-US",
 * }); // "en"
 */
export function resolveInitialLanguage({
  storedLanguage,
  browserLanguages = [],
  browserLanguage,
}) {
  const savedLanguage = normalizeLanguageCode(storedLanguage);

  if (SUPPORTED_LANGUAGES.includes(savedLanguage)) {
    return savedLanguage;
  }

  for (const browserPreference of browserLanguages) {
    const normalizedLanguage = normalizeLanguageCode(browserPreference);

    if (SUPPORTED_LANGUAGES.includes(normalizedLanguage)) {
      return normalizedLanguage;
    }
  }

  const primaryBrowserLanguage = normalizeLanguageCode(browserLanguage);

  if (SUPPORTED_LANGUAGES.includes(primaryBrowserLanguage)) {
    return primaryBrowserLanguage;
  }

  return DEFAULT_LANGUAGE;
}

/**
 * Определяет начальный язык по хранилищу браузера и языковым предпочтениям.
 *
 * @returns {string} Начальный язык приложения.
 */
export function getInitialLanguage() {
  let storedLanguage = null;

  if (typeof window !== "undefined") {
    try {
      storedLanguage = window.localStorage.getItem(LANGUAGE_STORAGE_KEY);
    } catch {
      storedLanguage = null;
    }
  }

  const browserLanguages =
    typeof navigator !== "undefined" && Array.isArray(navigator.languages)
      ? navigator.languages
      : [];

  const browserLanguage =
    typeof navigator !== "undefined" ? navigator.language : null;

  return resolveInitialLanguage({
    storedLanguage,
    browserLanguages,
    browserLanguage,
  });
}

/**
 * Сохраняет явно выбранный пользователем язык.
 *
 * @param {string} language - Поддерживаемый язык.
 * @returns {boolean} Признак сохранения настройки.
 */
export function saveLanguagePreference(language) {
  if (!SUPPORTED_LANGUAGES.includes(language)) {
    return false;
  }

  if (typeof window === "undefined") {
    return false;
  }

  try {
    window.localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
    return true;
  } catch {
    return false;
  }
}
