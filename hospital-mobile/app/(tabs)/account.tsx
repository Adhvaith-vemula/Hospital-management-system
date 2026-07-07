import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { Button, Card } from "@/components/ui";
import { useAuth } from "@/context/AuthContext";
import { roleColor } from "@/lib/roleColor";
import { API_BASE_URL } from "@/config";
import { colors, spacing, type as t } from "@/theme";

export default function AccountScreen() {
  const { user, signOut } = useAuth();
  const rc = roleColor(user?.role);

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      <Card>
        <View style={styles.row}>
          <View style={[styles.avatar, { backgroundColor: rc.soft }]}>
            <Text style={[styles.avatarText, { color: rc.color }]}>
              {(user?.email?.[0] ?? "?").toUpperCase()}
            </Text>
          </View>
          <View style={styles.identity}>
            <Text style={t.heading} numberOfLines={1}>
              {user?.email ?? "—"}
            </Text>
            <View style={[styles.rolePill, { backgroundColor: rc.soft }]}>
              <Text style={[styles.roleText, { color: rc.color }]}>{user?.role ?? "—"}</Text>
            </View>
          </View>
        </View>
      </Card>

      <Card style={{ marginTop: spacing.lg }}>
        <Text style={t.label}>SERVER</Text>
        <Text style={[t.body, { marginTop: spacing.xs }]} numberOfLines={1}>
          {API_BASE_URL}
        </Text>
        <Text style={[t.caption, { marginTop: spacing.sm }]}>
          Set this in app.json (extra.apiBaseUrl) or the EXPO_PUBLIC_API_BASE_URL env variable.
        </Text>
      </Card>

      <Button
        label="Sign out"
        variant="danger"
        onPress={() => signOut()}
        style={{ marginTop: spacing.xl }}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.mist },
  content: { padding: spacing.lg },
  row: { flexDirection: "row", alignItems: "center" },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    marginRight: spacing.lg,
  },
  avatarText: { fontSize: 24, fontWeight: "800" },
  identity: { flex: 1 },
  rolePill: {
    alignSelf: "flex-start",
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 999,
    marginTop: spacing.xs,
  },
  roleText: { fontSize: 12, fontWeight: "700" },
});
