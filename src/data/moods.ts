// Пресеты настроения для записи дневника — фиксированный набор из 5 значений,
// выбираются тапом в EntryModal вместо свободного ввода.
export type MoodKey = "great" | "good" | "okay" | "low" | "rough";

export const MOODS: { key: MoodKey; label: string; color: string }[] = [
  { key: "great", label: "Great", color: "#4F7A5B" },
  { key: "good", label: "Good", color: "#7A9B6E" },
  { key: "okay", label: "Okay", color: "#C9A24B" },
  { key: "low", label: "Low", color: "#C5622E" },
  { key: "rough", label: "Rough", color: "#B0402F" },
];

export function moodOf(key: string | null): (typeof MOODS)[number] | null {
  return MOODS.find((m) => m.key === key) ?? null;
}
