import { useCallback, useState } from 'react';

import { changeAppLanguage, getCurrentLanguage } from '../../../shared/i18n';
import {
  applyTheme,
  getInitialTheme,
  saveThemePreference,
} from '../../../shared/config/theme-preference.js';

/**
 * Управляет пользовательскими настройками интерфейса.
 *
 * @returns {{
 *   theme: string,
 *   language: string,
 *   toggleTheme: Function,
 *   changeLanguage: Function
 * }}
 */
export function useInterfacePreferences() {
  const [theme, setTheme] = useState(getInitialTheme);
  const [language, setLanguage] = useState(getCurrentLanguage);

  const toggleTheme = useCallback(() => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';

    setTheme(nextTheme);
    applyTheme(nextTheme);
    saveThemePreference(nextTheme);
  }, [theme]);

  const changeLanguage = useCallback(async (nextLanguage) => {
    await changeAppLanguage(nextLanguage);
    setLanguage(nextLanguage);
  }, []);

  return {
    theme,
    language,
    toggleTheme,
    changeLanguage,
  };
}
