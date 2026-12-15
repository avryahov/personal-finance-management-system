import { useTranslation } from 'react-i18next';

import { useInterfacePreferences } from '../../hooks/use-interface-preferences.js';

import styles from './app-controls.module.scss';

/**
 * Панель пользовательских настроек интерфейса.
 *
 * Предоставляет переключение темы и языка.
 *
 * @returns {JSX.Element}
 */
export function AppControls() {
  const { t } = useTranslation();

  const { theme, language, toggleTheme, changeLanguage } = useInterfacePreferences();

  const nextTheme = theme === 'light' ? 'dark' : 'light';

  return (
    <aside className={styles.controls} aria-label={t('interfacePreferences.title')}>
      <div className={styles.group}>
        <span className={styles.label}>{t('interfacePreferences.theme')}</span>

        <button
          type="button"
          className={styles.button}
          onClick={toggleTheme}
          aria-label={t(`interfacePreferences.switchTo.${nextTheme}`)}
          aria-pressed={theme === 'dark'}
        >
          {theme === 'dark'
            ? t('interfacePreferences.darkTheme')
            : t('interfacePreferences.lightTheme')}
        </button>
      </div>

      <div className={styles.group}>
        <label className={styles.label} htmlFor="interface-language">
          {t('interfacePreferences.language')}
        </label>

        <select
          id="interface-language"
          className={styles.select}
          value={language}
          onChange={(event) => changeLanguage(event.target.value)}
          aria-label={t('interfacePreferences.language')}
        >
          <option value="ru">{t('language.ru')}</option>
          <option value="en">{t('language.en')}</option>
        </select>
      </div>
    </aside>
  );
}
