import React, { useState } from "react";
import { FlatList, Modal, Pressable, StyleSheet, Text, View } from "react-native";
import { colors, radius, spacing, type as t } from "@/theme";

export interface Option<T> {
  label: string;
  value: T;
}

/**
 * A tappable field that opens a modal list of options. Used everywhere a native
 * picker would be — patient type, role, and consulting doctor — so we don't depend
 * on an extra native picker module.
 */
export function Select<T>({
  label,
  placeholder = "Select…",
  value,
  options,
  onChange,
  error,
}: {
  label: string;
  placeholder?: string;
  value: T | null;
  options: Option<T>[];
  onChange: (value: T) => void;
  error?: string;
}) {
  const [open, setOpen] = useState(false);
  const selected = options.find((o) => o.value === value);

  return (
    <View style={styles.wrap}>
      <Text style={styles.label}>{label}</Text>
      <Pressable
        accessibilityRole="button"
        onPress={() => setOpen(true)}
        style={[styles.control, !!error && styles.controlError]}
      >
        <Text style={[styles.value, !selected && styles.placeholder]} numberOfLines={1}>
          {selected ? selected.label : placeholder}
        </Text>
        <Text style={styles.chevron}>▾</Text>
      </Pressable>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)}>
          <Pressable style={styles.sheet} onPress={(e) => e.stopPropagation()}>
            <Text style={[t.heading, { marginBottom: spacing.md }]}>{label}</Text>
            <FlatList
              data={options}
              keyExtractor={(_, i) => String(i)}
              ItemSeparatorComponent={() => <View style={styles.sep} />}
              renderItem={({ item }) => {
                const isSel = item.value === value;
                return (
                  <Pressable
                    style={styles.row}
                    onPress={() => {
                      onChange(item.value);
                      setOpen(false);
                    }}
                  >
                    <Text style={[styles.rowText, isSel && styles.rowTextSel]}>{item.label}</Text>
                    {isSel ? <Text style={styles.check}>✓</Text> : null}
                  </Pressable>
                );
              }}
            />
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: spacing.lg },
  label: { ...t.label, marginBottom: spacing.sm },
  control: {
    height: 50,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: colors.surface,
  },
  controlError: { borderColor: colors.coral },
  value: { fontSize: 15, color: colors.ink, flex: 1 },
  placeholder: { color: colors.muted },
  chevron: { color: colors.muted, fontSize: 14, marginLeft: spacing.sm },
  errorText: { color: colors.coral, fontSize: 12, marginTop: spacing.xs, fontWeight: "600" },

  backdrop: { flex: 1, backgroundColor: "rgba(15,42,51,0.45)", justifyContent: "flex-end" },
  sheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    padding: spacing.xl,
    maxHeight: "70%",
  },
  sep: { height: 1, backgroundColor: colors.line },
  row: {
    paddingVertical: spacing.lg,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  rowText: { fontSize: 15, color: colors.ink },
  rowTextSel: { color: colors.primary, fontWeight: "700" },
  check: { color: colors.primary, fontSize: 16, fontWeight: "700" },
});
