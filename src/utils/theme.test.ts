import { describe, it, expect, beforeEach } from 'vitest';
import {
  getThemePreference,
  setThemePreference,
  applyThemeToDocument,
  initTheme,
  toggleThemePreference,
  subscribeToTheme,
  THEME_STORAGE_KEY
} from './theme';


describe('theme utility (Phase 45)', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
  });

  it('defaults to light when nothing is stored', () => {
    expect(getThemePreference()).toBe('light');
  });

  it('reads light theme when stored', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'light');
    expect(getThemePreference()).toBe('light');
  });

  it('reads dark theme when stored', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'dark');
    expect(getThemePreference()).toBe('dark');
  });

  it('falls back to light for any unrecognized or corrupted value', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'neon-green-mode');
    expect(getThemePreference()).toBe('light');
  });

  it('applies theme directly to the document element attribute', () => {
    applyThemeToDocument('light');
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');

    applyThemeToDocument('dark');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });

  it('stores and applies theme when setThemePreference is called', () => {
    setThemePreference('dark');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('dark');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');

    setThemePreference('light');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('light');
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
  });

  it('initializes the document on startup with initTheme', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'light');
    const initialized = initTheme();
    expect(initialized).toBe('light');
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');
  });

  it('notifies subscribers and toggles theme with toggleThemePreference', () => {
    const received: string[] = [];
    const unsubscribe = subscribeToTheme(t => received.push(t));

    const toggled1 = toggleThemePreference();
    expect(toggled1).toBe('dark');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');

    const toggled2 = toggleThemePreference();
    expect(toggled2).toBe('light');
    expect(document.documentElement.getAttribute('data-theme')).toBe('light');

    expect(received).toEqual(['dark', 'light']);

    unsubscribe();
    toggleThemePreference();
    expect(received).toEqual(['dark', 'light']); // No further calls after unsubscribe
  });
});

