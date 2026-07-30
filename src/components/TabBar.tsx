import { Pressable, View } from "react-native";
import { useRouter, usePathname } from "expo-router";
import { BookHeart, History, ChartPie, Settings } from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "../theme";
import { haptics } from "../services/haptics";

const TABS = [
  { href: "/", icon: BookHeart, match: "/" },
  { href: "/history", icon: History, match: "/history" },
  { href: "/stats", icon: ChartPie, match: "/stats" },
  { href: "/settings", icon: Settings, match: "/settings" },
] as const;

// Плавающая пилюля-навбар внизу экрана — композиция подсмотрена у Standy
// (rounded pill nav), но в собственной палитре и с иконками lucide.
export function TabBar() {
  const theme = useTheme();
  const router = useRouter();
  const pathname = usePathname();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={{
        position: "absolute",
        left: theme.spacing.xl,
        right: theme.spacing.xl,
        bottom: insets.bottom + theme.spacing.md,
        flexDirection: "row",
        backgroundColor: theme.colors.ink,
        borderRadius: theme.radius.pill,
        paddingVertical: theme.spacing.sm,
        shadowColor: "#000",
        shadowOpacity: 0.18,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 6 },
        elevation: 6,
      }}
    >
      {TABS.map(({ href, icon: Icon, match }) => {
        const active = pathname === match;
        return (
          <Pressable
            key={href}
            onPress={() => {
              if (!active) {
                haptics.tap();
                router.push(href);
              }
            }}
            style={{ flex: 1, alignItems: "center", paddingVertical: theme.spacing.sm }}
          >
            <Icon size={22} color={active ? theme.colors.accent : theme.colors.background} strokeWidth={2} />
          </Pressable>
        );
      })}
    </View>
  );
}
