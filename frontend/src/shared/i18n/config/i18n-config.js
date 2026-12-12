import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import enCommon from '../locales/en/common.json';
import ruCommon from '../locales/ru/common.json';
import { DEFAULT_LANGUAGE, SUPPORTED_LANGUAGES } from './languages.js';
import { getInitialLanguage } from '../model/language-preference.js';

/**
 * Ресурсы переводов по кодам поддерживаемых языков.
 *
 * @type {Object<string, { common: Object<string, unknown> }>}
 */
const resources = {
  ru: {
    common: ruCommon,
  },
  en: {
    common: enCommon,
  },
};

i18n.use(initReactI18next).init({
  resources,
  lng: getInitialLanguage(),
  fallbackLng: DEFAULT_LANGUAGE,
  supportedLngs: SUPPORTED_LANGUAGES,
  defaultNS: 'common',
  ns: ['common'],
  interpolation: {
    escapeValue: false,
  },
  initImmediate: false,
});

export { i18n };
