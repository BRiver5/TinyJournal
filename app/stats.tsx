import { useCallback, useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { useFocusEffect } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "../src/theme";
import { ScreenHeader } from "../src/components/ScreenHeader";
import { Card } from "../src/components/Card";
import { EmptyState } from "../src/components/EmptyState";
import { TabBar } from "../src/components/TabBar";
import { DonutChart } from "../src/components/DonutChart";
import { BarChart } from "../src/components/BarChart";
import { listEntries, type Entry } from "../src/data/entries";
import { MOODS } from "../src/data/moods";
import { computeStreaks } from "../src/lib/streak";
import { lastNDaysIso, formatWeekday, todayIso } from "../src/lib/dates";

export default function StatsScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [entries, setEntries] = useState<Entry[]>([]);

  useFocusEffect(
    useCallback(() => {
      listEntries().then(setEntries);
    }, [])
  );

  if (entries.length === 0) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: theme.colors.background,
          paddingTop: insets.top + theme.spacing.lg,
          paddingHorizontal: theme.spacing.lg,
        }}
      >
        <ScreenHeader title="Stats" />
        <EmptyState title="Nothing to show yet" description="Write a few entries and your stats will appear here." />
        <TabBar />
      </View>
    );
  }

  const streak = computeStreaks(
    entries.map((e) => e.date),
    todayIso()
  );

  const moodSegments = MOODS.map((m) => ({
    value: entries.filter((e) => e.mood === m.key).length,
    color: m.color,
  })).filter((s) => s.value > 0);

  const entryDates = new Set(entries.map((e) => e.date));
  const last7 = lastNDaysIso(7).map((date) => ({
    label: formatWeekday(date),
    value: entryDates.has(date) ? 1 : 0,
  }));

  return (
    <View
      style={{
        flex: 1,
        backgroundColor: theme.colors.background,
        paddingTop: insets.top + theme.spacing.lg,
        paddingHorizontal: theme.spacing.lg,
      }}
    >
      <ScreenHeader title="Stats" />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 96 }}>
        <View style={{ flexDirection: "row", gap: theme.spacing.md, marginBottom: theme.spacing.lg }}>
          <Card style={{ flex: 1 }}>
            <Text style={{ color: theme.colors.inkMuted, ...theme.typography.caption }}>Total entries</Text>
            <Text style={{ color: theme.colors.ink, ...theme.typography.title, marginTop: theme.spacing.xs }}>
              {entries.length}
            </Text>
          </Card>
          <Card style={{ flex: 1 }}>
            <Text style={{ color: theme.colors.inkMuted, ...theme.typography.caption }}>Best streak</Text>
            <Text style={{ color: theme.colors.ink, ...theme.typography.title, marginTop: theme.spacing.xs }}>
              {streak.longest}d
            </Text>
          </Card>
        </View>

        <Card style={{ marginBottom: theme.spacing.lg }}>
          <Text style={{ color: theme.colors.ink, ...theme.typography.subtitle, marginBottom: theme.spacing.lg }}>
            Last 7 days
          </Text>
          <BarChart data={last7} color={theme.colors.accent} />
        </Card>

        <Card>
          <Text style={{ color: theme.colors.ink, ...theme.typography.subtitle, marginBottom: theme.spacing.lg }}>
            Mood breakdown
          </Text>
          {moodSegments.length > 0 ? (
            <View style={{ flexDirection: "row", alignItems: "center", gap: theme.spacing.xl }}>
              <DonutChart segments={moodSegments} size={120} />
              <View style={{ gap: theme.spacing.sm }}>
                {MOODS.filter((m) => entries.some((e) => e.mood === m.key)).map((m) => (
                  <View key={m.key} style={{ flexDirection: "row", alignItems: "center", gap: theme.spacing.xs }}>
                    <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: m.color }} />
                    <Text style={{ color: theme.colors.inkMuted, ...theme.typography.caption }}>
                      {m.label} ({entries.filter((e) => e.mood === m.key).length})
                    </Text>
                  </View>
                ))}
              </View>
            </View>
          ) : (
            <Text style={{ color: theme.colors.inkMuted, ...theme.typography.body }}>
              Add a mood to your entries to see the breakdown.
            </Text>
          )}
        </Card>
      </ScrollView>

      <TabBar />
    </View>
  );
}
