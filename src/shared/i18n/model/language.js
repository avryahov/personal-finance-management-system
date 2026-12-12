import {
  DEFAULT_LANGUAGE,
  LANGUAGE_TO_LOCALE,
  isSupportedLanguage,
} from "../config/languages.js";
import { i18n } from "../config/i18n-config.js";
import { saveLanguagePreference } from "./language-preference.js";

/**
 * Меняет язык приложения и сохраняет выбор.
 *
 * @param {string} language - Поддерживаемый язык: "ru" или "en".
 * @returns {Promise<string>} Выбранный язык.
 * @throws {RangeError} Если язык не поддерживается.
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
 * Возвращает активный язык приложения.
 *
 * @returns {string} Идентификатор активного языка.
 */
export function getCurrentLanguage() {
  const currentLanguage = i18n.resolvedLanguage || i18n.language;

  if (isSupportedLanguage(currentLanguage)) {
    return currentLanguage;
  }

  return DEFAULT_LANGUAGE;
}

/**
 * Возвращает локаль Intl, связанную с активным языком.
 *
 * @returns {string} Активная локаль Intl.
 */
export function getCurrentLocale() {
  const currentLanguage = getCurrentLanguage();

  return LANGUAGE_TO_LOCALE[currentLanguage];
}
