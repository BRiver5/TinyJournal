import { View } from "react-native";
import Svg, { Circle, G } from "react-native-svg";

export type DonutSegment = { value: number; color: string };

// Простой донат-чарт на react-native-svg. Сегменты рисуются по кругу начиная
// с 12 часов (через поворот группы на -90°), пропорционально их доле в сумме.
export function DonutChart({
  segments,
  size = 140,
  strokeWidth = 18,
}: {
  segments: DonutSegment[];
  size?: number;
  strokeWidth?: number;
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const total = segments.reduce((sum, s) => sum + s.value, 0);

  let cumulative = 0;

  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size}>
        <G rotation={-90} originX={size / 2} originY={size / 2}>
          {total > 0 ? (
            segments.map((seg, i) => {
              const fraction = seg.value / total;
              const dash = fraction * circumference;
              const offset = -cumulative * circumference;
              cumulative += fraction;
              return (
                <Circle
                  key={i}
                  cx={size / 2}
                  cy={size / 2}
                  r={radius}
                  stroke={seg.color}
                  strokeWidth={strokeWidth}
                  strokeDasharray={`${dash} ${circumference}`}
                  strokeDashoffset={offset}
                  fill="none"
                  strokeLinecap="butt"
                />
              );
            })
          ) : (
            <Circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              stroke={segments[0]?.color ?? "#CCCCCC"}
              strokeWidth={strokeWidth}
              strokeOpacity={0.25}
              fill="none"
            />
          )}
        </G>
      </Svg>
    </View>
  );
}
