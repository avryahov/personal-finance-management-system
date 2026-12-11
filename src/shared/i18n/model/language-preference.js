import {
  DEFAULT_LANGUAGE,
  LANGUAGE_STORAGE_KEY,
  SUPPORTED_LANGUAGES,
  normalizeLanguageCode,
} from "../config/languages.js";

/**
 * Resolves the initial application language.
 *
 * @param {Object} options - Language detection options.
 * @param {string|null} options.storedLanguage - Saved language.
 * @param {string[]} options.browserLanguages - Browser preferences.
 * @param {string|null} options.browserLanguage - Primary browser language.
 * @returns {string} Supported application language.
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
 * Detects the initial language from browser storage and preferences.
 *
 * @returns {string} Initial application language.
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
 * Saves an explicit user language selection.
 *
 * @param {string} language - Supported language.
 * @returns {boolean} Whether the preference was saved.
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
