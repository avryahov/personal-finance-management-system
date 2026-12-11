import {
  DEFAULT_LANGUAGE,
  LANGUAGE_TO_LOCALE,
  isSupportedLanguage,
} from "../config/languages.js";
import { i18n } from "../config/i18n-config.js";
import { saveLanguagePreference } from "./language-preference.js";

/**
 * Changes the application language and persists the selection.
 *
 * @param {string} language - Supported language: "ru" or "en".
 * @returns {Promise<string>} Selected language.
 * @throws {RangeError} When the language is unsupported.
 */
export async function changeAppLanguage(language) {
  if (!isSupportedLanguage(language)) {
    throw new RangeError(`Unsupported application language: "${language}".`);
  }

  await i18n.changeLanguage(language);
  saveLanguagePreference(language);

  return language;
}

/**
 * Returns the active application language.
 *
 * @returns {string} Active language identifier.
 */
export function getCurrentLanguage() {
  const currentLanguage = i18n.resolvedLanguage || i18n.language;

  if (isSupportedLanguage(currentLanguage)) {
    return currentLanguage;
  }

  return DEFAULT_LANGUAGE;
}

/**
 * Returns the Intl locale associated with the active language.
 *
 * @returns {string} Active Intl locale.
 */
export function getCurrentLocale() {
  const currentLanguage = getCurrentLanguage();

  return LANGUAGE_TO_LOCALE[currentLanguage];
}
