import { useEffect, useState } from "react";
import { Alert, Modal, Pressable, ScrollView, Text, TextInput, View } from "react-native";
import { X, Trash2 } from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "../theme";
import { PrimaryButton } from "./PrimaryButton";
import { MOODS, type MoodKey } from "../data/moods";
import type { Entry } from "../data/entries";
import { haptics } from "../services/haptics";

const PROMPTS = ["What happened today?", "How did you feel?", "One thing you're grateful for"];

export function EntryModal({
  visible,
  dateLabel,
  initial,
  onClose,
  onSave,
  onDelete,
}: {
  visible: boolean;
  dateLabel: string;
  initial: Entry | null;
  onClose: () => void;
  onSave: (lines: [string, string, string], mood: MoodKey | null) => Promise<void>;
  onDelete?: () => Promise<void>;
}) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [lines, setLines] = useState<[string, string, string]>(["", "", ""]);
  const [mood, setMood] = useState<MoodKey | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (visible) {
      setLines([initial?.line1 ?? "", initial?.line2 ?? "", initial?.line3 ?? ""]);
      setMood(initial?.mood ?? null);
    }
  }, [visible, initial]);

  const canSave = lines[0].trim().length > 0;

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.35)", justifyContent: "flex-end" }}>
        <View
          style={{
            backgroundColor: theme.colors.background,
            borderTopLeftRadius: theme.radius.lg,
            borderTopRightRadius: theme.radius.lg,
            paddingHorizontal: theme.spacing.lg,
            paddingTop: theme.spacing.lg,
            paddingBottom: insets.bottom + theme.spacing.lg,
            maxHeight: "88%",
          }}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: theme.spacing.lg,
            }}
          >
            <Text style={{ color: theme.colors.ink, ...theme.typography.title }}>{dateLabel}</Text>
            <Pressable onPress={onClose} hitSlop={12}>
              <X size={22} color={theme.colors.inkMuted} />
            </Pressable>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            {PROMPTS.map((prompt, i) => (
              <View key={prompt} style={{ marginBottom: theme.spacing.lg }}>
                <Text
                  style={{
                    color: theme.colors.inkMuted,
                    ...theme.typography.caption,
                    marginBottom: theme.spacing.xs,
                  }}
                >
                  {prompt}
                </Text>
                <TextInput
                  value={lines[i]}
                  onChangeText={(text) =>
                    setLines((prev) => {
                      const next = [...prev] as [string, string, string];
                      next[i] = text;
                      return next;
                    })
                  }
                  placeholder="Write a sentence..."
                  placeholderTextColor={theme.colors.inkFaint}
                  multiline
                  style={{
                    borderWidth: 1,
                    borderColor: theme.colors.border,
                    borderRadius: theme.radius.md,
                    padding: theme.spacing.md,
                    color: theme.colors.ink,
                    minHeight: 48,
                    ...theme.typography.body,
                  }}
                />
              </View>
            ))}

            <Text
              style={{ color: theme.colors.inkMuted, ...theme.typography.caption, marginBottom: theme.spacing.sm }}
            >
              Mood
            </Text>
            <View
              style={{ flexDirection: "row", flexWrap: "wrap", gap: theme.spacing.sm, marginBottom: theme.spacing.xl }}
            >
              {MOODS.map((m) => {
                const active = mood === m.key;
                return (
                  <Pressable
                    key={m.key}
                    onPress={() => {
                      haptics.tap();
                      setMood(active ? null : m.key);
                    }}
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: theme.spacing.xs,
                      backgroundColor: active ? m.color : theme.colors.surfaceAlt,
                      borderRadius: theme.radius.pill,
                      paddingVertical: theme.spacing.sm,
                      paddingHorizontal: theme.spacing.md,
                    }}
                  >
                    <View
                      style={{
                        width: 8,
                        height: 8,
                        borderRadius: 4,
                        backgroundColor: active ? theme.colors.onAccent : m.color,
                      }}
                    />
                    <Text
                      style={{
                        color: active ? theme.colors.onAccent : theme.colors.inkMuted,
                        ...theme.typography.label,
                      }}
                    >
                      {m.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <PrimaryButton
              label={saving ? "Saving..." : "Save entry"}
              disabled={!canSave || saving}
              onPress={async () => {
                setSaving(true);
                try {
                  await onSave(lines, mood);
                } finally {
                  setSaving(false);
                }
              }}
            />

            {onDelete ? (
              <Pressable
                onPress={() =>
                  Alert.alert("Delete entry?", `This removes your entry for ${dateLabel}.`, [
                    { text: "Cancel", style: "cancel" },
                    {
                      text: "Delete",
                      style: "destructive",
                      onPress: () => {
                        haptics.warning();
                        onDelete();
                      },
                    },
                  ])
                }
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: theme.spacing.xs,
                  marginTop: theme.spacing.lg,
                  paddingVertical: theme.spacing.sm,
                }}
              >
                <Trash2 size={16} color={theme.colors.danger} />
                <Text style={{ color: theme.colors.danger, ...theme.typography.label }}>Delete entry</Text>
              </Pressable>
            ) : null}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
