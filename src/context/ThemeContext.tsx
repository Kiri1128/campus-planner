import React, { createContext, useEffect, useMemo, useState } from 'react';
import { loadJson, saveJson, STORAGE_KEYS } from '../storage/asyncStorage';
import { isThemeMode, ThemeColors, ThemeMode, themes } from '../theme/colors';

export interface ThemeContextValue {
  mode: ThemeMode;
  colors: ThemeColors;
  isLoading: boolean;
  setMode: (mode: ThemeMode) => void;
}

export const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [mode, setModeState] = useState<ThemeMode>('light');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const saved = await loadJson<unknown>(STORAGE_KEYS.THEME);
      if (isThemeMode(saved)) {
        setModeState(saved);
      }
      setIsLoading(false);
    })();
  }, []);

  const value = useMemo<ThemeContextValue>(
    () => ({
      mode,
      colors: themes[mode],
      isLoading,
      setMode: (next: ThemeMode) => {
        setModeState(next);
        void saveJson(STORAGE_KEYS.THEME, next);
      },
    }),
    [mode, isLoading]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
