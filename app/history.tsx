import { useCallback, useState } from "react";
import { Pressable, SectionList, Text, View } from "react-native";
import { useFocusEffect } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "../src/theme";
import { ScreenHeader } from "../src/components/ScreenHeader";
import { Card } from "../src/components/Card";
import { EmptyState } from "../src/components/EmptyState";
import { TabBar } from "../src/components/TabBar";
import { EntryModal } from "../src/components/EntryModal";
import { deleteEntry, listEntries, updateEntry, type Entry } from "../src/data/entries";
import { moodOf, type MoodKey } from "../src/data/moods";
import { formatFull, formatMonthGroup, formatTime } from "../src/lib/dates";

type Section = { title: string; data: Entry[] };

function groupByMonth(entries: Entry[]): Section[] {
  const map = new Map<string, Entry[]>();
  for (const entry of entries) {
    const key = formatMonthGroup(entry.date);
    if (!map.has(key)) map.set(key, []);
    map.get(key)!.push(entry);
  }
  return Array.from(map.entries()).map(([title, data]) => ({ title, data }));
}

export default function HistoryScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [entries, setEntries] = useState<Entry[]>([]);
  const [selected, setSelected] = useState<Entry | null>(null);

  const load = useCallback(() => {
    listEntries().then(setEntries);
  }, []);

  useFocusEffect(load);

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: theme.colors.background,
        paddingTop: insets.top + theme.spacing.lg,
        paddingHorizontal: theme.spacing.lg,
      }}
    >
      <ScreenHeader title="History" subtitle="Every entry you've written." />

      <SectionList
        sections={groupByMonth(entries)}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 96 }}
        ListEmptyComponent={
          <EmptyState title="No entries yet" description="Your written days will show up here." />
        }
        renderSectionHeader={({ section }) => (
          <Text
            style={{
              color: theme.colors.inkMuted,
              ...theme.typography.label,
              marginTop: theme.spacing.md,
              marginBottom: theme.spacing.sm,
            }}
          >
            {section.title}
          </Text>
        )}
        renderItem={({ item }) => {
          const mood = moodOf(item.mood);
          return (
            <Pressable onPress={() => setSelected(item)}>
              <Card style={{ marginBottom: theme.spacing.sm }}>
                <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                  <Text style={{ color: theme.colors.ink, ...theme.typography.label }}>
                    {formatFull(item.date)} · {formatTime(item.created_at)}
                  </Text>
                  {mood ? (
                    <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: mood.color }} />
                  ) : null}
                </View>
                <Text
                  style={{ color: theme.colors.inkMuted, ...theme.typography.body, marginTop: theme.spacing.xs }}
                  numberOfLines={2}
                >
                  {[item.line1, item.line2, item.line3].filter(Boolean).join(" · ")}
                </Text>
              </Card>
            </Pressable>
          );
        }}
      />

      {selected ? (
        <EntryModal
          visible={!!selected}
          dateLabel={`${formatFull(selected.date)} · ${formatTime(selected.created_at)}`}
          initial={selected}
          onClose={() => setSelected(null)}
          onSave={async (lines, mood: MoodKey | null) => {
            await updateEntry(selected.id, { line1: lines[0], line2: lines[1], line3: lines[2], mood });
            setSelected(null);
            load();
          }}
          onDelete={async () => {
            await deleteEntry(selected.id);
            setSelected(null);
            load();
          }}
        />
      ) : null}

      <TabBar />
    </View>
  );
}
