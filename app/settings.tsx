import { useCallback, useState } from "react";
import { Text, View } from "react-native";
import { useFocusEffect } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "../src/theme";
import { ScreenHeader } from "../src/components/ScreenHeader";
import { Card } from "../src/components/Card";
import { SegmentedControl } from "../src/components/SegmentedControl";
import { TabBar } from "../src/components/TabBar";
import { loadSettings, saveSetting, DEFAULT_SETTINGS, type Settings, type ThemePreference } from "../src/data/settings";
import { requestNotificationPermission, scheduleDaily, cancelAll } from "../src/services/notifications";
import { Toggle } from "../src/components/Toggle";
import { useThemePreference } from "../src/theme/ThemePreferenceContext";

const REMINDER_PRESETS = [
  { label: "Morning · 8:00 AM", hour: 8, minute: 0 },
  { label: "Evening · 6:00 PM", hour: 18, minute: 0 },
  { label: "Evening · 9:00 PM", hour: 21, minute: 0 },
  { label: "Night · 10:30 PM", hour: 22, minute: 30 },
];

const REMINDER_ID = "daily-journal-reminder";

export default function SettingsScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const { preference, setPreference } = useThemePreference();

  useFocusEffect(
    useCallback(() => {
      loadSettings().then(setSettings);
    }, [])
  );

  const activePresetIndex = REMINDER_PRESETS.findIndex(
    (p) => p.hour === settings.reminderHour && p.minute === settings.reminderMinute
  );

  async function applyReminder(enabled: boolean, hour: number, minute: number) {
    if (enabled) {
      const granted = await requestNotificationPermission();
      if (!granted) return;
      await scheduleDaily({
        id: REMINDER_ID,
        hour,
        minute,
        title: "Time to journal",
        body: "Three lines about today — what happened, how you felt, what you're grateful for.",
      });
    } else {
      await cancelAll();
    }
    await saveSetting("reminder_enabled", enabled ? "1" : "0");
    setSettings((s) => ({ ...s, reminderEnabled: enabled }));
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
      <ScreenHeader title="Settings" />

      <Card style={{ marginBottom: theme.spacing.lg }}>
        <Text style={{ color: theme.colors.ink, ...theme.typography.subtitle, marginBottom: theme.spacing.md }}>
          Appearance
        </Text>
        <SegmentedControl<ThemePreference>
          options={[
            { value: "light", label: "Light" },
            { value: "dark", label: "Dark" },
            { value: "system", label: "System" },
          ]}
          value={preference}
          onChange={setPreference}
        />
      </Card>

      <Card>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
          <Text style={{ color: theme.colors.ink, ...theme.typography.subtitle }}>Daily reminder</Text>
          <Toggle
            value={settings.reminderEnabled}
            onValueChange={(value) => applyReminder(value, settings.reminderHour, settings.reminderMinute)}
          />
        </View>
        {settings.reminderEnabled ? (
          <View style={{ marginTop: theme.spacing.lg }}>
            <SegmentedControl<string>
              options={REMINDER_PRESETS.map((p, i) => ({ value: String(i), label: p.label }))}
              value={String(activePresetIndex === -1 ? 2 : activePresetIndex)}
              onChange={async (value) => {
                const preset = REMINDER_PRESETS[Number(value)];
                await saveSetting("reminder_hour", String(preset.hour));
                await saveSetting("reminder_minute", String(preset.minute));
                setSettings((s) => ({ ...s, reminderHour: preset.hour, reminderMinute: preset.minute }));
                await applyReminder(true, preset.hour, preset.minute);
              }}
            />
          </View>
        ) : null}
      </Card>

      <TabBar />
    </View>
  );
}
