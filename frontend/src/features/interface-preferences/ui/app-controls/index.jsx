import { useTranslation } from 'react-i18next';

import { useInterfacePreferences } from '../../hooks/use-interface-preferences.js';

import styles from './app-controls.module.scss';

export function AppControls() {
  const { t } = useTranslation();

  const { theme, language, toggleTheme, changeLanguage } = useInterfacePreferences();

  const nextTheme = theme === 'light' ? 'dark' : 'light';
  const nextLanguage = language === 'ru' ? 'en' : 'ru';

  return (
    <aside className={styles.controls} aria-label={t('interfacePreferences.title')}>
      <button
        type="button"
        role="switch"
        className={`${styles.themeSwitch} ${theme === 'dark' ? styles.themeSwitchDark : ''}`}
        onClick={toggleTheme}
        aria-checked={theme === 'dark'}
        aria-label={t(`interfacePreferences.switchTo.${nextTheme}`)}
        title={t(`interfacePreferences.switchTo.${nextTheme}`)}
      >
        <span className={styles.themeThumb} aria-hidden="true" />

        <span
          className={`${styles.themeIcon} ${theme === 'light' ? styles.themeIconActive : ''}`}
          aria-hidden="true"
        >
          <i className="fa-solid fa-sun" />
        </span>

        <span
          className={`${styles.themeIcon} ${theme === 'dark' ? styles.themeIconActive : ''}`}
          aria-hidden="true"
        >
          <i className="fa-solid fa-moon" />
        </span>
      </button>

      <button
        type="button"
        className={styles.languageButton}
        onClick={() => changeLanguage(nextLanguage)}
        aria-label={`${t('interfacePreferences.language')}: ${nextLanguage.toUpperCase()}`}
        title={`${t('interfacePreferences.language')}: ${nextLanguage.toUpperCase()}`}
      >
        {language.toUpperCase()}
      </button>
    </aside>
  );
}
