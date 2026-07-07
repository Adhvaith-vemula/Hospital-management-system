import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { colors, radius, shadow, spacing } from "@/theme";

/** Compact metric tile for the analytics summary row. */
export function StatCard({
  label,
  value,
  accent = colors.primary,
}: {
  label: string;
  value: string;
  accent?: string;
}) {
  return (
    <View style={styles.card}>
      <View style={[styles.tick, { backgroundColor: accent }]} />
      <Text style={styles.value} numberOfLines={1} adjustsFontSizeToFit>
        {value}
      </Text>
      <Text style={styles.label}>{label.toUpperCase()}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    padding: spacing.lg,
    minHeight: 92,
    justifyContent: "center",
    ...shadow.card,
  },
  tick: { width: 24, height: 3, borderRadius: 2, marginBottom: spacing.sm },
  value: { fontSize: 20, fontWeight: "800", color: colors.ink, letterSpacing: -0.3 },
  label: { fontSize: 11, fontWeight: "700", color: colors.muted, marginTop: spacing.xs, letterSpacing: 0.3 },
});
