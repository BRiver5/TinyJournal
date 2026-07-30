import { createContext, useContext } from "react";
import type { ThemePreference } from "../data/settings";

// Живёт рядом с SchemeContext, но хранит "сырое" предпочтение (включая
// "system"), а не уже разрешённый light/dark — Settings-экран читает и
// меняет именно его, RootLayout сам разрешает "system" через useColorScheme().
export type ThemePreferenceContextValue = {
  preference: ThemePreference;
  setPreference: (value: ThemePreference) => void;
};

export const ThemePreferenceContext = createContext<ThemePreferenceContextValue | null>(null);

export function useThemePreference(): ThemePreferenceContextValue {
  const ctx = useContext(ThemePreferenceContext);
  if (!ctx) throw new Error("useThemePreference() must be used within ThemePreferenceContext.Provider");
  return ctx;
}
