import { Text, View } from "react-native";
import { useTheme } from "../theme";

export type BarDatum = { label: string; value: number };

// Простой столбчатый чарт на чистых View — без SVG, для сравнения по дням/
// категориям. Для круговых долей используй DonutChart.
export function BarChart({ data, color, height = 120 }: { data: BarDatum[]; color: string; height?: number }) {
  const theme = useTheme();
  const max = Math.max(1, ...data.map((d) => d.value));

  return (
    <View style={{ flexDirection: "row", alignItems: "flex-end", height, gap: theme.spacing.sm }}>
      {data.map((d, i) => (
        <View key={i} style={{ flex: 1, alignItems: "center" }}>
          <View
            style={{
              width: "100%",
              height: Math.max(4, (d.value / max) * (height - 20)),
              backgroundColor: color,
              borderRadius: theme.radius.sm,
            }}
          />
          <Text style={{ fontSize: 10, color: theme.colors.inkFaint, marginTop: theme.spacing.xs }}>{d.label}</Text>
        </View>
      ))}
    </View>
  );
}
