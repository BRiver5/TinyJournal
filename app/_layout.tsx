import { useCallback, useEffect, useState } from "react";
import { useColorScheme } from "react-native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import * as SplashScreen from "expo-splash-screen";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { getDb } from "../src/db/client";
import { useTheme } from "../src/theme";
import { SchemeContext } from "../src/theme/SchemeContext";
import { ThemePreferenceContext } from "../src/theme/ThemePreferenceContext";
import { loadSettings, saveSetting, type ThemePreference } from "../src/data/settings";

SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const [ready, setReady] = useState(false);
  const [preference, setPreferenceState] = useState<ThemePreference>("light");
  const systemScheme = useColorScheme();

  useEffect(() => {
    getDb()
      .then(async () => {
        const settings = await loadSettings();
        setPreferenceState(settings.themePreference);
      })
      .finally(() => {
        setReady(true);
        SplashScreen.hideAsync().catch(() => {});
      });
  }, []);

  const setPreference = useCallback((value: ThemePreference) => {
    setPreferenceState(value);
    saveSetting("theme_preference", value).catch(() => {});
  }, []);

  if (!ready) return null;

  const resolvedScheme = preference === "system" ? (systemScheme === "dark" ? "dark" : "light") : preference;

  return (
    <ThemePreferenceContext.Provider value={{ preference, setPreference }}>
      <SchemeContext.Provider value={resolvedScheme}>
        <RootLayoutContent />
      </SchemeContext.Provider>
    </ThemePreferenceContext.Provider>
  );
}

function RootLayoutContent() {
  const theme = useTheme();
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar style={theme.scheme === "dark" ? "light" : "dark"} />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: theme.colors.background },
          }}
        />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
