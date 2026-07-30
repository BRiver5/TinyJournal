import { getDb } from "../db/client";

export type ThemePreference = "light" | "dark" | "system";

export type Settings = {
  themePreference: ThemePreference;
  reminderEnabled: boolean;
  reminderHour: number;
  reminderMinute: number;
};

export const DEFAULT_SETTINGS: Settings = {
  themePreference: "light",
  reminderEnabled: false,
  reminderHour: 21,
  reminderMinute: 0,
};

export async function loadSettings(): Promise<Settings> {
  const db = await getDb();
  const rows = await db.getAllAsync<{ key: string; value: string }>("SELECT key, value FROM settings;");
  const map = Object.fromEntries(rows.map((r) => [r.key, r.value]));

  return {
    themePreference: (map.theme_preference as ThemePreference) ?? DEFAULT_SETTINGS.themePreference,
    reminderEnabled: map.reminder_enabled === "1",
    reminderHour: map.reminder_hour ? Number(map.reminder_hour) : DEFAULT_SETTINGS.reminderHour,
    reminderMinute: map.reminder_minute ? Number(map.reminder_minute) : DEFAULT_SETTINGS.reminderMinute,
  };
}

export async function saveSetting(key: string, value: string): Promise<void> {
  const db = await getDb();
  await db.runAsync("INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?);", [key, value]);
}
