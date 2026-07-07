import React, { ReactNode } from "react";
import { StyleSheet, View, ViewStyle } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors, spacing } from "@/theme";

/** Consistent screen padding + safe-area handling + app background. */
export function Screen({
  children,
  style,
  edges = ["top"],
  padded = true,
}: {
  children: ReactNode;
  style?: ViewStyle;
  edges?: ("top" | "bottom" | "left" | "right")[];
  padded?: boolean;
}) {
  return (
    <SafeAreaView edges={edges} style={styles.safe}>
      <View style={[padded && styles.padded, style]}>{children}</View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.mist },
  padded: { flex: 1, paddingHorizontal: spacing.lg },
});
