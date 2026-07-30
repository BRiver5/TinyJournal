import { getDb } from "../db/client";
import { generateId } from "../lib/id";
import type { MoodKey } from "./moods";

export type Entry = {
  id: string;
  date: string; // YYYY-MM-DD — можно несколько записей на одну дату
  line1: string;
  line2: string;
  line3: string;
  mood: MoodKey | null;
  created_at: string;
  updated_at: string;
};

export type EntryContent = {
  line1: string;
  line2: string;
  line3: string;
  mood: MoodKey | null;
};

export async function listEntries(): Promise<Entry[]> {
  const db = await getDb();
  return db.getAllAsync<Entry>("SELECT * FROM entries ORDER BY date DESC, created_at DESC;");
}

export async function listEntriesByDate(date: string): Promise<Entry[]> {
  const db = await getDb();
  return db.getAllAsync<Entry>("SELECT * FROM entries WHERE date = ? ORDER BY created_at ASC;", [date]);
}

export async function addEntry(date: string, content: EntryContent): Promise<Entry> {
  const db = await getDb();
  const now = new Date().toISOString();
  const entry: Entry = { id: generateId(), date, ...content, created_at: now, updated_at: now };
  await db.runAsync(
    "INSERT INTO entries (id, date, line1, line2, line3, mood, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?);",
    [entry.id, entry.date, entry.line1, entry.line2, entry.line3, entry.mood, entry.created_at, entry.updated_at]
  );
  return entry;
}

export async function updateEntry(id: string, content: EntryContent): Promise<void> {
  const db = await getDb();
  const now = new Date().toISOString();
  await db.runAsync("UPDATE entries SET line1 = ?, line2 = ?, line3 = ?, mood = ?, updated_at = ? WHERE id = ?;", [
    content.line1,
    content.line2,
    content.line3,
    content.mood,
    now,
    id,
  ]);
}

export async function deleteEntry(id: string): Promise<void> {
  const db = await getDb();
  await db.runAsync("DELETE FROM entries WHERE id = ?;", [id]);
}
