import { light, dark, type Palette } from "./colors";
import { typography } from "./typography";
import { spacing, radius } from "./spacing";
import { duration, easing, spring } from "./motion";
import { useSchemeContext } from "./SchemeContext";

export type Theme = {
  colors: Palette;
  typography: typeof typography;
  spacing: typeof spacing;
  radius: typeof radius;
  motion: { duration: typeof duration; easing: typeof easing; spring: typeof spring };
  scheme: "light" | "dark";
};

// Дефолт — светлая тема, ВСЕГДА, независимо от системной темы устройства,
// если явно не выбрано иное. Компоненты вызывают useTheme() без аргумента —
// значение берётся из SchemeContext (заполняется в app/_layout.tsx на основе
// сохранённого выбора пользователя в Settings), а не из useColorScheme()
// напрямую, чтобы приложение не становилось тёмным молча на любом телефоне
// с системным dark mode.
export function useTheme(scheme?: "light" | "dark"): Theme {
  const contextScheme = useSchemeContext();
  const resolved = scheme ?? contextScheme ?? "light";
  return {
    colors: resolved === "dark" ? dark : light,
    typography,
    spacing,
    radius,
    motion: { duration, easing, spring },
    scheme: resolved,
  };
}
