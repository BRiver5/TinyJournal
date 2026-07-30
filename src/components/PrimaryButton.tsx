import { Pressable, Text } from "react-native";
import { useTheme } from "../theme";
import { haptics } from "../services/haptics";

type Props = {
  label: string;
  onPress: () => void;
  disabled?: boolean;
};

export function PrimaryButton({ label, onPress, disabled }: Props) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={() => {
        haptics.press();
        onPress();
      }}
      disabled={disabled}
      style={({ pressed }) => ({
        backgroundColor: theme.colors.accent,
        opacity: disabled ? 0.5 : pressed ? 0.85 : 1,
        borderRadius: theme.radius.pill,
        paddingVertical: theme.spacing.md,
        paddingHorizontal: theme.spacing.xl,
        alignItems: "center",
      })}
    >
      <Text style={{ color: theme.colors.onAccent, ...theme.typography.subtitle }}>{label}</Text>
    </Pressable>
  );
}
