export function todayIso(): string {
  return toIso(new Date());
}

export function toIso(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function startOfWeek(date = new Date()): Date {
  const d = new Date(date);
  const day = d.getDay();
  const diff = (day + 6) % 7; // неделя начинается с понедельника
  d.setDate(d.getDate() - diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function formatShort(date: Date): string {
  return date.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}

// Парсит YYYY-MM-DD как локальную дату в полдень (не UTC-полночь), чтобы
// форматирование не съезжало на соседний день из-за часового пояса устройства.
function parseIsoLocal(iso: string): Date {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d, 12, 0, 0);
}

export function formatFull(iso: string): string {
  return parseIsoLocal(iso).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
}

export function formatWeekday(iso: string): string {
  return parseIsoLocal(iso).toLocaleDateString(undefined, { weekday: "short" }).slice(0, 2);
}

export function formatMonthGroup(iso: string): string {
  return parseIsoLocal(iso).toLocaleDateString(undefined, { month: "long", year: "numeric" });
}

// Список из `count` дат ISO, заканчивающийся сегодняшним днём (по возрастанию).
export function lastNDaysIso(count: number, today = todayIso()): string[] {
  const [y, m, d] = today.split("-").map(Number);
  const days: string[] = [];
  for (let i = count - 1; i >= 0; i--) {
    const date = new Date(y, m - 1, d - i, 12, 0, 0);
    days.push(toIso(date));
  }
  return days;
}
