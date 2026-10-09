import { useState, useEffect, useCallback } from 'react';
import {
  getThemePreference,
  setThemePreference,
  toggleThemePreference,
  subscribeToTheme,
  type ThemeMode
} from '../utils/theme';

export function useTheme() {
  const [theme, setTheme] = useState<ThemeMode>(() => getThemePreference());

  useEffect(() => {
    return subscribeToTheme(newTheme => setTheme(newTheme));
  }, []);

  const toggle = useCallback(() => {
    return toggleThemePreference();
  }, []);

  const set = useCallback((newTheme: ThemeMode) => {
    setThemePreference(newTheme);
  }, []);

  return {
    theme,
    isDark: theme === 'dark',
    isLight: theme === 'light',
    setTheme: set,
    toggleTheme: toggle
  };
}
