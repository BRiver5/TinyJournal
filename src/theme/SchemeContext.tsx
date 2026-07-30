import { createContext, useContext } from "react";

// Провайдер живёт в app/_layout.tsx и разрешает "system" в фактический
// light/dark через useColorScheme() до того, как значение попадёт сюда.
// useTheme() читает контекст, если явный scheme-параметр не передан —
// так весь набор общих компонентов (Card, кнопки и т.д.) подхватывает
// выбор пользователя без изменений в каждом из них.
export const SchemeContext = createContext<"light" | "dark" | null>(null);

export function useSchemeContext(): "light" | "dark" | null {
  return useContext(SchemeContext);
}
