import { Pressable, Text } from "react-native";
import { useTheme } from "../theme";
import { haptics } from "../services/haptics";

type Props = {
  label: string;
  onPress: () => void;
};

export function SecondaryButton({ label, onPress }: Props) {
  const theme = useTheme();
  return (
    <Pressable
      onPress={() => {
        haptics.tap();
        onPress();
      }}
      style={({ pressed }) => ({
        borderWidth: 1,
        borderColor: theme.colors.border,
        opacity: pressed ? 0.7 : 1,
        borderRadius: theme.radius.pill,
        paddingVertical: theme.spacing.md,
        paddingHorizontal: theme.spacing.xl,
        alignItems: "center",
      })}
    >
      <Text style={{ color: theme.colors.ink, ...theme.typography.subtitle }}>{label}</Text>
    </Pressable>
  );
}
