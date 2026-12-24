export const THEMES = Object.freeze(['light', 'dark']);

export const DEFAULT_THEME = 'light';

export const THEME_STORAGE_KEY = 'pfms.theme';

/**
 * Проверяет допустимость темы.
 *
 * @param {string} theme
 * @returns {boolean}
 */
export function isSupportedTheme(theme) {
  return THEMES.includes(theme);
}

/**
 * Определяет начальную тему.
 *
 * Приоритет:
 * 1. Сохранённое предпочтение пользователя.
 * 2. Системное предпочтение браузера.
 * 3. Светлая тема.
 *
 * @param {Object} options
 * @returns {string}
 */
export function resolveInitialTheme({ storedTheme, prefersDark = false } = {}) {
  if (isSupportedTheme(storedTheme)) {
    return storedTheme;
  }

  return prefersDark ? 'dark' : DEFAULT_THEME;
}

/**
 * Получает начальную тему из браузера.
 *
 * @returns {string}
 */
export function getInitialTheme() {
  if (typeof window === 'undefined') {
    return DEFAULT_THEME;
  }

  let storedTheme = null;

  try {
    storedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
  } catch {
    storedTheme = null;
  }

  const prefersDark =
    typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : false;

  return resolveInitialTheme({
    storedTheme,
    prefersDark,
  });
}

/**
 * Применяет тему к HTML-документу.
 *
 * @param {string} theme
 * @returns {boolean}
 */
export function applyTheme(theme) {
  if (!isSupportedTheme(theme)) {
    return false;
  }

  if (typeof document === 'undefined') {
    return false;
  }

  document.documentElement.dataset.theme = theme;

  return true;
}

/**
 * Сохраняет выбранную тему.
 *
 * @param {string} theme
 * @returns {boolean}
 */
export function saveThemePreference(theme) {
  if (!isSupportedTheme(theme)) {
    return false;
  }

  if (typeof window === 'undefined') {
    return false;
  }

  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    return true;
  } catch {
    return false;
  }
}

/**
 * Инициализирует тему до первого отображения интерфейса.
 */
export function initializeThemePreference() {
  const theme = getInitialTheme();

  applyTheme(theme);

  return theme;
}
