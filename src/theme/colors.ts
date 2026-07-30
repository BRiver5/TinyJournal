// Палитра приложения. Это единственный файл, где должны жить цветовые значения —
// компоненты и экраны берут цвета только отсюда, магические hex-коды в JSX запрещены.
//
// ВАЖНО: при старте нового приложения из шаблона поменяй accent (и, если нужно,
// background/surface) на свои — дизайн не должен повторяться от приложения к приложению,
// даже если тема совпадает.

export const light = {
  background: "#FBF6EF",
  backgroundAlt: "#F5EEE2",
  surface: "#FFFFFF",
  surfaceAlt: "#F0E6D6",
  border: "#E6D9C4",
  ink: "#2B2420",
  inkMuted: "#7A6F63",
  inkFaint: "#B0A497",
  onAccent: "#FFFFFF",
  accent: "#C5622E",
  danger: "#C1443B",
  success: "#4F7A5B",
};

export const dark = {
  background: "#1C1712",
  backgroundAlt: "#221C16",
  surface: "#2A231C",
  surfaceAlt: "#332B22",
  border: "#3D332A",
  ink: "#F2E9DD",
  inkMuted: "#B8AA98",
  inkFaint: "#8A7C6C",
  onAccent: "#FFFFFF",
  accent: "#E08249",
  danger: "#E2685D",
  success: "#6FA37D",
};

export type Palette = typeof light;
