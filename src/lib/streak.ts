export type StreakResult = { current: number; longest: number };

// Чистая функция без React/БД — принимает список дат записей (любой порядок,
// дубликаты допустимы) и "сегодня", возвращает текущий и лучший стрик в днях.
// Текущий стрик не обнуляется, если сегодняшняя запись ещё не написана, но
// вчерашняя есть — считаем от последнего непрерывного дня назад.
export function computeStreaks(entryDates: string[], today: string): StreakResult {
  const unique = Array.from(new Set(entryDates)).sort();
  if (unique.length === 0) return { current: 0, longest: 0 };

  let longest = 1;
  let run = 1;
  for (let i = 1; i < unique.length; i++) {
    const diffDays = daysBetween(unique[i - 1], unique[i]);
    run = diffDays === 1 ? run + 1 : 1;
    longest = Math.max(longest, run);
  }

  const dateSet = new Set(unique);
  const cursor = new Date(today);
  if (!dateSet.has(today)) cursor.setDate(cursor.getDate() - 1);

  let current = 0;
  while (dateSet.has(isoOf(cursor))) {
    current += 1;
    cursor.setDate(cursor.getDate() - 1);
  }

  return { current, longest };
}

function daysBetween(a: string, b: string): number {
  const msPerDay = 24 * 60 * 60 * 1000;
  return Math.round((new Date(b).getTime() - new Date(a).getTime()) / msPerDay);
}

function isoOf(date: Date): string {
  return date.toISOString().slice(0, 10);
}
