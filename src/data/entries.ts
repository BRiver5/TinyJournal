import { getDb } from "../db/client";
import { generateId } from "../lib/id";
import type { MoodKey } from "./moods";

export type Entry = {
  id: string;
  date: string; // YYYY-MM-DD, unique per day
  line1: string;
  line2: string;
  line3: string;
  mood: MoodKey | null;
  created_at: string;
  updated_at: string;
};

export type EntryDraft = {
  date: string;
  line1: string;
  line2: string;
  line3: string;
  mood: MoodKey | null;
};

export async function listEntries(): Promise<Entry[]> {
  const db = await getDb();
  return db.getAllAsync<Entry>("SELECT * FROM entries ORDER BY date DESC;");
}

export async function getEntryByDate(date: string): Promise<Entry | null> {
  const db = await getDb();
  const row = await db.getFirstAsync<Entry>("SELECT * FROM entries WHERE date = ?;", [date]);
  return row ?? null;
}

// Одна запись на дату — при сохранении либо создаём новую, либо обновляем
// существующую для этой даты (UNIQUE(date) в схеме гарантирует это на уровне БД).
export async function upsertEntry(draft: EntryDraft): Promise<Entry> {
  const db = await getDb();
  const existing = await getEntryByDate(draft.date);
  const now = new Date().toISOString();

  if (existing) {
    await db.runAsync(
      "UPDATE entries SET line1 = ?, line2 = ?, line3 = ?, mood = ?, updated_at = ? WHERE id = ?;",
      [draft.line1, draft.line2, draft.line3, draft.mood, now, existing.id]
    );
    return { ...existing, ...draft, updated_at: now };
  }

  const entry: Entry = { id: generateId(), ...draft, created_at: now, updated_at: now };
  await db.runAsync(
    "INSERT INTO entries (id, date, line1, line2, line3, mood, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?);",
    [entry.id, entry.date, entry.line1, entry.line2, entry.line3, entry.mood, entry.created_at, entry.updated_at]
  );
  return entry;
}

export async function deleteEntry(id: string): Promise<void> {
  const db = await getDb();
  await db.runAsync("DELETE FROM entries WHERE id = ?;", [id]);
}
