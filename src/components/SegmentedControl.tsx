import { Pressable, Text, View } from "react-native";
import { useTheme } from "../theme";
import { haptics } from "../services/haptics";

type Option<T extends string> = { value: T; label: string };

// Пилюли-сегменты — композиция подсмотрена у DashDone (фильтры Tasks), но в
// собственной палитре. Переиспользуется для выбора темы и пресетов времени.
export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
}: {
  options: Option<T>[];
  value: T;
  onChange: (value: T) => void;
}) {
  const theme = useTheme();
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", gap: theme.spacing.sm }}>
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <Pressable
            key={opt.value}
            onPress={() => {
              if (!active) {
                haptics.tap();
                onChange(opt.value);
              }
            }}
            style={{
              backgroundColor: active ? theme.colors.accent : theme.colors.surfaceAlt,
              borderRadius: theme.radius.pill,
              paddingVertical: theme.spacing.sm,
              paddingHorizontal: theme.spacing.lg,
            }}
          >
            <Text
              style={{
                color: active ? theme.colors.onAccent : theme.colors.inkMuted,
                ...theme.typography.label,
              }}
            >
              {opt.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
