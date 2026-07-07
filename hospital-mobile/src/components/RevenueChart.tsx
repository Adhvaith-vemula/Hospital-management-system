import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { colors, radius, spacing, type as t } from "@/theme";
import { formatCompact } from "@/lib/format";
import type { RevenueDataPoint } from "@/types";

/**
 * A dependency-free bar chart built from plain Views. Each bar height is scaled to
 * the max revenue in the set. Horizontally scrollable when there are many periods.
 * (Avoids pulling in a native chart/SVG library we can't verify against the SDK.)
 */
export function RevenueChart({ data }: { data: RevenueDataPoint[] }) {
  if (!data || data.length === 0) {
    return (
      <View style={styles.emptyChart}>
        <Text style={t.caption}>No revenue in this period yet.</Text>
      </View>
    );
  }

  const max = Math.max(...data.map((d) => d.revenue), 1);
  const CHART_HEIGHT = 160;
  const BAR_WIDTH = 44;

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.scroll}>
      {data.map((d, i) => {
        const h = Math.max(4, Math.round((d.revenue / max) * CHART_HEIGHT));
        return (
          <View key={i} style={[styles.col, { width: BAR_WIDTH }]}>
            <Text style={styles.value} numberOfLines={1}>
              {formatCompact(d.revenue)}
            </Text>
            <View style={[styles.barTrack, { height: CHART_HEIGHT }]}>
              <View style={[styles.bar, { height: h }]} />
            </View>
            <Text style={styles.axis} numberOfLines={1}>
              {shortLabel(d.period)}
            </Text>
          </View>
        );
      })}
    </ScrollView>
  );
}

/** 2026-07 -> "Jul '26", 2026-07-04 -> "4 Jul", 2026 -> "2026". */
function shortLabel(period: string): string {
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const daily = /^(\d{4})-(\d{2})-(\d{2})$/.exec(period);
  if (daily) return `${parseInt(daily[3], 10)} ${months[parseInt(daily[2], 10) - 1]}`;
  const monthly = /^(\d{4})-(\d{2})$/.exec(period);
  if (monthly) return `${months[parseInt(monthly[2], 10) - 1]} '${monthly[1].slice(2)}`;
  return period;
}

const styles = StyleSheet.create({
  scroll: { paddingVertical: spacing.sm, gap: spacing.sm },
  col: { alignItems: "center" },
  value: { fontSize: 10, color: colors.muted, marginBottom: spacing.xs, fontWeight: "600" },
  barTrack: { justifyContent: "flex-end", width: "100%", alignItems: "center" },
  bar: {
    width: 26,
    backgroundColor: colors.primary,
    borderTopLeftRadius: radius.sm,
    borderTopRightRadius: radius.sm,
  },
  axis: { fontSize: 11, color: colors.muted, marginTop: spacing.sm },
  emptyChart: { height: 120, alignItems: "center", justifyContent: "center" },
});
