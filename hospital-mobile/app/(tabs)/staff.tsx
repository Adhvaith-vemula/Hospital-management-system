import React, { useCallback, useEffect, useState } from "react";
import {
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { Button, Card, EmptyState, Field, LoadingScreen, OfflineBanner } from "@/components/ui";
import { Select } from "@/components/Select";
import { createUser, getUsers, resetUserPassword } from "@/api/endpoints";
import { apiErrorMessage, isNetworkError } from "@/api/client";
import { readCache, savedAgo, writeCache } from "@/lib/cache";
import { manageableRoles } from "@/lib/roles";
import { roleColor } from "@/lib/roleColor";
import { useAuth } from "@/context/AuthContext";
import type { StaffUser } from "@/types";
import { colors, radius, spacing, type as t } from "@/theme";

const PASSWORD_HINT = "Min 6 chars with upper, lower, a digit, and a symbol.";

export default function StaffScreen() {
  const { user } = useAuth();
  const roles = manageableRoles(user?.role);

  const [users, setUsers] = useState<StaffUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [staleAt, setStaleAt] = useState<number | null>(null);

  const [showCreate, setShowCreate] = useState(false);
  const [resetTarget, setResetTarget] = useState<StaffUser | null>(null);

  const load = useCallback(async (opts: { silent?: boolean } = {}) => {
    if (!opts.silent) setLoading(true);
    setError(null);
    try {
      const data = await getUsers();
      setUsers(data);
      setStaleAt(null);
      void writeCache("staff:users", data);
    } catch (e) {
      if (isNetworkError(e)) {
        const cached = await readCache<StaffUser[]>("staff:users");
        if (cached) {
          setUsers(cached.data);
          setStaleAt(cached.savedAt);
        } else {
          setError(apiErrorMessage(e));
        }
      } else {
        setError(apiErrorMessage(e));
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (loading) return <LoadingScreen />;

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <View style={styles.header}>
        <View>
          <Text style={t.display}>Staff</Text>
          <Text style={t.caption}>{users.length} team member{users.length === 1 ? "" : "s"}</Text>
        </View>
        <Pressable style={styles.addBtn} onPress={() => setShowCreate(true)}>
          <Ionicons name="add" size={20} color={colors.white} />
          <Text style={styles.addText}>Add</Text>
        </Pressable>
      </View>

      <FlatList
        data={users}
        keyExtractor={(u) => u.id}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); load({ silent: true }); }} tintColor={colors.primary} />
        }
        ListHeaderComponent={staleAt ? <OfflineBanner savedAgo={savedAgo(staleAt)} /> : null}
        renderItem={({ item }) => {
          const rc = roleColor(item.role);
          return (
            <Card style={styles.userCard}>
              <View style={styles.userRow}>
                <View style={[styles.avatar, { backgroundColor: rc.soft }]}>
                  <Text style={[styles.avatarText, { color: rc.color }]}>{item.email[0]?.toUpperCase()}</Text>
                </View>
                <View style={styles.userInfo}>
                  <Text style={styles.userEmail} numberOfLines={1}>{item.email}</Text>
                  <View style={[styles.rolePill, { backgroundColor: rc.soft }]}>
                    <Text style={[styles.roleText, { color: rc.color }]}>{item.role}</Text>
                  </View>
                </View>
              </View>
              <Button label="Reset password" variant="ghost" onPress={() => setResetTarget(item)} style={styles.resetBtn} />
            </Card>
          );
        }}
        ListEmptyComponent={
          error ? (
            <EmptyState title="Couldn't load staff" message={error} tone="error" actionLabel="Try again" onAction={() => load()} />
          ) : (
            <EmptyState title="No staff yet" message="Add your first team member." actionLabel="Add staff" onAction={() => setShowCreate(true)} />
          )
        }
      />

      <CreateUserModal
        visible={showCreate}
        roles={roles}
        onClose={() => setShowCreate(false)}
        onCreated={() => { setShowCreate(false); load({ silent: true }); }}
      />

      <ResetPasswordModal
        user={resetTarget}
        onClose={() => setResetTarget(null)}
        onDone={() => setResetTarget(null)}
      />
    </SafeAreaView>
  );
}

function CreateUserModal({
  visible,
  roles,
  onClose,
  onCreated,
}: {
  visible: boolean;
  roles: string[];
  onClose: () => void;
  onCreated: () => void;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function reset() {
    setEmail(""); setPassword(""); setRole(null); setError(null);
  }

  async function onSubmit() {
    setError(null);
    if (!email.trim() || !password || !role) {
      setError("Fill in email, password, and role.");
      return;
    }
    setSaving(true);
    try {
      await createUser({ email: email.trim(), password, role });
      reset();
      onCreated();
    } catch (e) {
      setError(apiErrorMessage(e, "Couldn't create the user."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <SheetModal visible={visible} title="Add staff" onClose={() => { reset(); onClose(); }}>
      <Field label="Email" value={email} onChangeText={setEmail} placeholder="name@korutla.hospital" autoCapitalize="none" keyboardType="email-address" />
      <Field label="Temporary password" value={password} onChangeText={setPassword} placeholder="••••••••" secureTextEntry hint={PASSWORD_HINT} />
      <Select label="Role" value={role} onChange={setRole} options={roles.map((r) => ({ label: r, value: r }))} placeholder="Select role" />
      {error ? <Text style={styles.modalError}>{error}</Text> : null}
      <Button label="Create user" onPress={onSubmit} loading={saving} style={{ marginTop: spacing.sm }} />
    </SheetModal>
  );
}

function ResetPasswordModal({
  user,
  onClose,
  onDone,
}: {
  user: StaffUser | null;
  onClose: () => void;
  onDone: () => void;
}) {
  const [password, setPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function onSubmit() {
    if (!user) return;
    setError(null);
    if (!password) {
      setError("Enter a new password.");
      return;
    }
    setSaving(true);
    try {
      await resetUserPassword(user.id, password);
      setSuccess(true);
      setTimeout(() => { setPassword(""); setSuccess(false); onDone(); }, 900);
    } catch (e) {
      setError(apiErrorMessage(e, "Couldn't reset the password."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <SheetModal visible={!!user} title="Reset password" onClose={() => { setPassword(""); setError(null); onClose(); }}>
      <Text style={[t.caption, { marginBottom: spacing.md }]}>{user?.email}</Text>
      <Field label="New password" value={password} onChangeText={setPassword} placeholder="••••••••" secureTextEntry hint={PASSWORD_HINT} />
      {error ? <Text style={styles.modalError}>{error}</Text> : null}
      {success ? <Text style={styles.modalSuccess}>Password updated ✓</Text> : null}
      <Button label="Update password" onPress={onSubmit} loading={saving} style={{ marginTop: spacing.sm }} />
    </SheetModal>
  );
}

function SheetModal({
  visible,
  title,
  onClose,
  children,
}: {
  visible: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <KeyboardAvoidingView style={styles.modalFlex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <Pressable style={styles.modalBackdrop} onPress={onClose}>
          <Pressable style={styles.modalSheet} onPress={(e) => e.stopPropagation()}>
            <View style={styles.modalHandle} />
            <View style={styles.modalTitleRow}>
              <Text style={t.title}>{title}</Text>
              <Pressable onPress={onClose} hitSlop={10}>
                <Ionicons name="close" size={22} color={colors.muted} />
              </Pressable>
            </View>
            {children}
          </Pressable>
        </Pressable>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.mist },
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    gap: 2,
  },
  addText: { color: colors.white, fontWeight: "700", fontSize: 14 },

  list: { padding: spacing.lg, paddingBottom: spacing.xxl },
  userCard: { marginBottom: spacing.md },
  userRow: { flexDirection: "row", alignItems: "center" },
  avatar: { width: 44, height: 44, borderRadius: 22, alignItems: "center", justifyContent: "center", marginRight: spacing.md },
  avatarText: { fontSize: 18, fontWeight: "800" },
  userInfo: { flex: 1 },
  userEmail: { ...t.body, fontWeight: "600" },
  rolePill: { alignSelf: "flex-start", paddingHorizontal: 10, paddingVertical: 3, borderRadius: 999, marginTop: 3 },
  roleText: { fontSize: 11, fontWeight: "700" },
  resetBtn: { alignSelf: "flex-start", height: 38, paddingHorizontal: 0, marginTop: spacing.xs },

  modalFlex: { flex: 1 },
  modalBackdrop: { flex: 1, backgroundColor: "rgba(15,42,51,0.45)", justifyContent: "flex-end" },
  modalSheet: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.lg,
    borderTopRightRadius: radius.lg,
    padding: spacing.xl,
    paddingBottom: spacing.xxl,
  },
  modalHandle: { alignSelf: "center", width: 40, height: 4, borderRadius: 2, backgroundColor: colors.line, marginBottom: spacing.lg },
  modalTitleRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: spacing.lg },
  modalError: { color: colors.coral, fontSize: 13, fontWeight: "600", marginBottom: spacing.sm },
  modalSuccess: { color: colors.primary, fontSize: 13, fontWeight: "700", marginBottom: spacing.sm },
});
