import { StyleSheet, Text, View } from "react-native";

import { colors, radius, spacing } from "../theme";

export type StatusTone = "neutral" | "info" | "success" | "warning" | "danger";

const TONE_COLORS: Record<StatusTone, { background: string; foreground: string }> = {
  neutral: { background: colors.surfaceMuted, foreground: colors.textMuted },
  info: { background: "rgba(96, 165, 250, 0.16)", foreground: colors.info },
  success: { background: "rgba(52, 211, 153, 0.16)", foreground: colors.success },
  warning: { background: "rgba(251, 191, 36, 0.16)", foreground: colors.warning },
  danger: { background: "rgba(248, 113, 113, 0.16)", foreground: colors.danger },
};

interface StatusPillProps {
  label: string;
  tone?: StatusTone;
}

export function StatusPill({ label, tone = "neutral" }: StatusPillProps) {
  const palette = TONE_COLORS[tone];
  return (
    <View style={[styles.pill, { backgroundColor: palette.background }]}>
      <Text style={[styles.label, { color: palette.foreground }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    alignSelf: "flex-start",
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  label: {
    fontSize: 12,
    fontWeight: "600",
    textTransform: "capitalize",
  },
});
