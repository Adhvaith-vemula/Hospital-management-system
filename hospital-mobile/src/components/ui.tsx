import React, { ReactNode } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TextInputProps,
  View,
  ViewStyle,
} from "react-native";
import { colors, radius, shadow, spacing, type as t } from "@/theme";

/** Primary/secondary/danger button with pressed + loading + disabled states. */
export function Button({
  label,
  onPress,
  variant = "primary",
  loading = false,
  disabled = false,
  style,
}: {
  label: string;
  onPress: () => void;
  variant?: "primary" | "secondary" | "danger" | "ghost";
  loading?: boolean;
  disabled?: boolean;
  style?: ViewStyle;
}) {
  const isDisabled = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      onPress={onPress}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.btn,
        variant === "primary" && styles.btnPrimary,
        variant === "secondary" && styles.btnSecondary,
        variant === "danger" && styles.btnDanger,
        variant === "ghost" && styles.btnGhost,
        pressed && !isDisabled && styles.btnPressed,
        isDisabled && styles.btnDisabled,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={variant === "secondary" || variant === "ghost" ? colors.primary : colors.white} />
      ) : (
        <Text
          style={[
            styles.btnLabel,
            (variant === "secondary" || variant === "ghost") && { color: colors.primary },
          ]}
        >
          {label}
        </Text>
      )}
    </Pressable>
  );
}

/** Card surface with subtle shadow. Optional colored left rail (e.g. OP/IP). */
export function Card({
  children,
  style,
  railColor,
}: {
  children: ReactNode;
  style?: ViewStyle;
  railColor?: string;
}) {
  return (
    <View style={[styles.card, railColor ? { paddingLeft: spacing.lg } : null, style]}>
      {railColor ? <View style={[styles.rail, { backgroundColor: railColor }]} /> : null}
      {children}
    </View>
  );
}

/** Small pill label. */
export function Badge({
  label,
  color = colors.primary,
  soft = colors.primarySoft,
}: {
  label: string;
  color?: string;
  soft?: string;
}) {
  return (
    <View style={[styles.badge, { backgroundColor: soft }]}>
      <Text style={[styles.badgeText, { color }]}>{label}</Text>
    </View>
  );
}

/** Monospaced ID chip — the signature treatment for KRL patient IDs. */
export function IdChip({ value }: { value: string }) {
  return (
    <View style={styles.idChip}>
      <Text style={styles.idChipText}>{value}</Text>
    </View>
  );
}

/** Labeled text field with optional error line. */
export function Field({
  label,
  error,
  hint,
  ...props
}: TextInputProps & { label: string; error?: string; hint?: string }) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        placeholderTextColor={colors.muted}
        style={[styles.input, !!error && styles.inputError]}
        {...props}
      />
      {hint && !error ? <Text style={styles.hint}>{hint}</Text> : null}
      {error ? <Text style={styles.errorText}>{error}</Text> : null}
    </View>
  );
}

export function SectionTitle({ children, right }: { children: ReactNode; right?: ReactNode }) {
  return (
    <View style={styles.sectionTitleRow}>
      <Text style={t.label}>{String(children).toUpperCase()}</Text>
      {right}
    </View>
  );
}

/** Full-screen centered loading spinner. */
export function LoadingScreen({ label }: { label?: string }) {
  return (
    <View style={styles.centered}>
      <ActivityIndicator size="large" color={colors.primary} />
      {label ? <Text style={[t.caption, { marginTop: spacing.md }]}>{label}</Text> : null}
    </View>
  );
}

/** Empty / error state with a title, message, and optional action. */
export function EmptyState({
  title,
  message,
  actionLabel,
  onAction,
  tone = "neutral",
}: {
  title: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
  tone?: "neutral" | "error";
}) {
  return (
    <View style={styles.empty}>
      <Text style={[t.heading, tone === "error" && { color: colors.coral }]}>{title}</Text>
      {message ? <Text style={[t.caption, styles.emptyMsg]}>{message}</Text> : null}
      {actionLabel && onAction ? (
        <Button label={actionLabel} onPress={onAction} variant="secondary" style={{ marginTop: spacing.lg }} />
      ) : null}
    </View>
  );
}

/** Thin banner shown when displaying cached (offline) data. */
export function OfflineBanner({ savedAgo }: { savedAgo: string }) {
  return (
    <View style={styles.offline}>
      <View style={styles.offlineDot} />
      <Text style={styles.offlineText}>Offline — showing data saved {savedAgo}</Text>
    </View>
  );
}

export function Divider() {
  return <View style={styles.divider} />;
}

const styles = StyleSheet.create({
  btn: {
    height: 50,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.lg,
  },
  btnPrimary: { backgroundColor: colors.primary },
  btnSecondary: { backgroundColor: colors.primarySoft },
  btnDanger: { backgroundColor: colors.coral },
  btnGhost: { backgroundColor: "transparent" },
  btnPressed: { opacity: 0.85 },
  btnDisabled: { opacity: 0.5 },
  btnLabel: { color: colors.white, fontSize: 15, fontWeight: "700" },

  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.line,
    overflow: "hidden",
    ...shadow.card,
  },
  rail: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: 5,
  },

  badge: {
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  badgeText: { fontSize: 12, fontWeight: "700" },

  idChip: {
    alignSelf: "flex-start",
    backgroundColor: colors.ink,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.sm,
  },
  idChipText: {
    color: "#DCEFEC",
    fontFamily: t.mono.fontFamily,
    fontSize: 12,
    letterSpacing: 0.5,
  },

  field: { marginBottom: spacing.lg },
  fieldLabel: { ...t.label, marginBottom: spacing.sm },
  input: {
    height: 50,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.md,
    paddingHorizontal: spacing.lg,
    fontSize: 15,
    color: colors.ink,
    backgroundColor: colors.surface,
  },
  inputError: { borderColor: colors.coral },
  hint: { ...t.caption, marginTop: spacing.xs },
  errorText: { color: colors.coral, fontSize: 12, marginTop: spacing.xs, fontWeight: "600" },

  sectionTitleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.md,
  },

  centered: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.mist },

  empty: { alignItems: "center", justifyContent: "center", paddingVertical: spacing.xxl, paddingHorizontal: spacing.xl },
  emptyMsg: { textAlign: "center", marginTop: spacing.sm },

  offline: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.amberSoft,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.sm,
    marginBottom: spacing.md,
  },
  offlineDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: colors.amber, marginRight: spacing.sm },
  offlineText: { color: colors.amber, fontSize: 12, fontWeight: "600" },

  divider: { height: 1, backgroundColor: colors.line, marginVertical: spacing.md },
});
