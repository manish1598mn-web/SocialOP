/**
 * Theme persistence and DOM synchronizer for SocialOP (Phase 45).
 *
 * Owns the 'socialop_theme' storage key and manages the <html data-theme="dark|light">
 * attribute, providing immediate CSS variable updates with zero flash of unstyled theme.
 */

export type ThemeMode = 'dark' | 'light';

export const THEME_STORAGE_KEY = 'socialop_theme';

type ThemeListener = (theme: ThemeMode) => void;
const listeners = new Set<ThemeListener>();

export function subscribeToTheme(listener: ThemeListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function getThemePreference(): ThemeMode {
  try {
    if (typeof localStorage === 'undefined') return 'dark';
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === 'light' || stored === 'dark') {
      return stored;
    }
  } catch {
    // Fall back to default if localStorage is inaccessible (e.g. strict private mode)
  }
  return 'dark'; // Deep Space Dark is the canonical default theme
}

export function applyThemeToDocument(theme: ThemeMode): void {
  if (typeof document !== 'undefined' && document.documentElement) {
    document.documentElement.setAttribute('data-theme', theme);
  }
}

export function setThemePreference(theme: ThemeMode): void {
  try {
    if (typeof localStorage !== 'undefined') {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    }
  } catch {
    // Gracefully handle storage failures
  }
  applyThemeToDocument(theme);
  listeners.forEach(fn => {
    try {
      fn(theme);
    } catch {
      // Ignore listener error
    }
  });
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('socialop:theme-change', { detail: theme }));
  }
}

export function toggleThemePreference(): ThemeMode {
  const current = getThemePreference();
  const next: ThemeMode = current === 'dark' ? 'light' : 'dark';
  setThemePreference(next);
  return next;
}

export function initTheme(): ThemeMode {
  const current = getThemePreference();
  applyThemeToDocument(current);
  return current;
}

