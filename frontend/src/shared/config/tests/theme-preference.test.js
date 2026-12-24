import { describe, expect, it } from 'vitest';

import { DEFAULT_THEME, isSupportedTheme, resolveInitialTheme } from '../theme-preference.js';

describe('theme preference', () => {
  it('uses the saved light theme', () => {
    expect(
      resolveInitialTheme({
        storedTheme: 'light',
        prefersDark: true,
      }),
    ).toBe('light');
  });

  it('uses the saved dark theme', () => {
    expect(
      resolveInitialTheme({
        storedTheme: 'dark',
        prefersDark: false,
      }),
    ).toBe('dark');
  });

  it('uses the system dark preference when no theme is saved', () => {
    expect(
      resolveInitialTheme({
        storedTheme: null,
        prefersDark: true,
      }),
    ).toBe('dark');
  });

  it('uses the light theme when no preference exists', () => {
    expect(
      resolveInitialTheme({
        storedTheme: null,
        prefersDark: false,
      }),
    ).toBe(DEFAULT_THEME);
  });

  it('ignores unsupported saved themes', () => {
    expect(
      resolveInitialTheme({
        storedTheme: 'blue',
        prefersDark: false,
      }),
    ).toBe('light');
  });

  it('recognizes supported themes', () => {
    expect(isSupportedTheme('light')).toBe(true);
    expect(isSupportedTheme('dark')).toBe(true);
    expect(isSupportedTheme('blue')).toBe(false);
  });
});
