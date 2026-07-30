import { useCallback, useState } from "react";
import { Text, View } from "react-native";
import { useFocusEffect } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Flame, Trophy } from "lucide-react-native";
import { useTheme } from "../src/theme";
import { ScreenHeader } from "../src/components/ScreenHeader";
import { Card } from "../src/components/Card";
import { PrimaryButton } from "../src/components/PrimaryButton";
import { SecondaryButton } from "../src/components/SecondaryButton";
import { TabBar } from "../src/components/TabBar";
import { EntryModal } from "../src/components/EntryModal";
import {
  listEntries,
  listEntriesByDate,
  addEntry,
  updateEntry,
  deleteEntry,
  type Entry,
} from "../src/data/entries";
import { moodOf, type MoodKey } from "../src/data/moods";
import { computeStreaks } from "../src/lib/streak";
import { formatFull, formatTime, todayIso } from "../src/lib/dates";

export default function TodayScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [todayEntries, setTodayEntries] = useState<Entry[]>([]);
  const [streak, setStreak] = useState({ current: 0, longest: 0 });
  const [modalVisible, setModalVisible] = useState(false);
  const [editingEntry, setEditingEntry] = useState<Entry | null>(null);

  const today = todayIso();

  const load = useCallback(() => {
    listEntriesByDate(today).then(setTodayEntries);
    listEntries().then((entries) => setStreak(computeStreaks(entries.map((e) => e.date), today)));
  }, [today]);

  useFocusEffect(load);

  function openNew() {
    setEditingEntry(null);
    setModalVisible(true);
  }

  function openEdit(entry: Entry) {
    setEditingEntry(entry);
    setModalVisible(true);
  }

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: theme.colors.background,
        paddingTop: insets.top + theme.spacing.lg,
        paddingHorizontal: theme.spacing.lg,
      }}
    >
      <ScreenHeader title="TinyJournal" subtitle="Three lines a day." />

      <View style={{ flexDirection: "row", gap: theme.spacing.md, marginBottom: theme.spacing.lg }}>
        <Card style={{ flex: 1 }}>
          <Flame size={20} color={theme.colors.accent} />
          <Text style={{ color: theme.colors.inkMuted, ...theme.typography.caption, marginTop: theme.spacing.sm }}>
            Current streak
          </Text>
          <Text style={{ color: theme.colors.ink, ...theme.typography.title, marginTop: theme.spacing.xs }}>
            {streak.current} {streak.current === 1 ? "day" : "days"}
          </Text>
        </Card>
        <Card style={{ flex: 1 }}>
          <Trophy size={20} color={theme.colors.accent} />
          <Text style={{ color: theme.colors.inkMuted, ...theme.typography.caption, marginTop: theme.spacing.sm }}>
            Best streak
          </Text>
          <Text style={{ color: theme.colors.ink, ...theme.typography.title, marginTop: theme.spacing.xs }}>
            {streak.longest} {streak.longest === 1 ? "day" : "days"}
          </Text>
        </Card>
      </View>

      {todayEntries.length === 0 ? (
        <Card>
          <Text style={{ color: theme.colors.ink, ...theme.typography.subtitle }}>
            You haven't written today yet.
          </Text>
          <Text style={{ color: theme.colors.inkMuted, ...theme.typography.body, marginTop: theme.spacing.xs }}>
            Three short lines — what happened, how you felt, what you're grateful for.
          </Text>
          <View style={{ marginTop: theme.spacing.lg }}>
            <PrimaryButton label="Write today's entry" onPress={openNew} />
          </View>
        </Card>
      ) : (
        <View>
          {todayEntries.map((entry) => {
            const mood = moodOf(entry.mood);
            return (
              <Card key={entry.id} style={{ marginBottom: theme.spacing.md }}>
                <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                  <Text style={{ color: theme.colors.inkMuted, ...theme.typography.caption }}>
                    {formatTime(entry.created_at)}
                  </Text>
                  {mood ? (
                    <View style={{ flexDirection: "row", alignItems: "center", gap: theme.spacing.xs }}>
                      <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: mood.color }} />
                      <Text style={{ color: theme.colors.inkMuted, ...theme.typography.label }}>{mood.label}</Text>
                    </View>
                  ) : null}
                </View>
                <Text style={{ color: theme.colors.ink, ...theme.typography.body, marginTop: theme.spacing.sm }}>
                  {entry.line1}
                </Text>
                {entry.line2 ? (
                  <Text style={{ color: theme.colors.ink, ...theme.typography.body, marginTop: theme.spacing.xs }}>
                    {entry.line2}
                  </Text>
                ) : null}
                {entry.line3 ? (
                  <Text style={{ color: theme.colors.ink, ...theme.typography.body, marginTop: theme.spacing.xs }}>
                    {entry.line3}
                  </Text>
                ) : null}
                <View style={{ marginTop: theme.spacing.md }}>
                  <SecondaryButton label="Edit entry" onPress={() => openEdit(entry)} />
                </View>
              </Card>
            );
          })}
          <SecondaryButton label="Add another entry" onPress={openNew} />
        </View>
      )}

      <EntryModal
        visible={modalVisible}
        dateLabel={editingEntry ? `${formatFull(today)} · ${formatTime(editingEntry.created_at)}` : formatFull(today)}
        initial={editingEntry}
        onClose={() => setModalVisible(false)}
        onSave={async (lines, mood: MoodKey | null) => {
          const content = { line1: lines[0], line2: lines[1], line3: lines[2], mood };
          if (editingEntry) {
            await updateEntry(editingEntry.id, content);
          } else {
            await addEntry(today, content);
          }
          setModalVisible(false);
          load();
        }}
        onDelete={
          editingEntry
            ? async () => {
                await deleteEntry(editingEntry.id);
                setModalVisible(false);
                load();
              }
            : undefined
        }
      />

      <TabBar />
    </View>
  );
}
