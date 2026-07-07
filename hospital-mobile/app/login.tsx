import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button, Field } from "@/components/ui";
import { useAuth } from "@/context/AuthContext";
import { login as loginRequest } from "@/api/endpoints";
import { apiErrorMessage } from "@/api/client";
import { API_BASE_URL } from "@/config";
import { colors, spacing, type as t } from "@/theme";

export default function LoginScreen() {
  const { signIn } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit() {
    setError(null);
    if (!email.trim() || !password) {
      setError("Enter your email and password to continue.");
      return;
    }
    setLoading(true);
    try {
      const user = await loginRequest(email.trim(), password);
      await signIn(user);
      // RootNavigator handles redirect once `user` is set.
    } catch (e) {
      setError(apiErrorMessage(e, "Couldn't sign you in."));
    } finally {
      setLoading(false);
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.brand}>
            <View style={styles.mark}>
              <Text style={styles.markPlus}>+</Text>
            </View>
            <Text style={styles.brandName}>Korutla Hospital</Text>
            <Text style={styles.brandSub}>Staff sign in</Text>
          </View>

          <View style={styles.form}>
            <Field
              label="Email"
              value={email}
              onChangeText={setEmail}
              placeholder="you@korutla.hospital"
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
              textContentType="username"
            />
            <Field
              label="Password"
              value={password}
              onChangeText={setPassword}
              placeholder="••••••••"
              secureTextEntry
              textContentType="password"
              onSubmitEditing={onSubmit}
              returnKeyType="go"
            />

            {error ? <Text style={styles.error}>{error}</Text> : null}

            <Button label="Sign in" onPress={onSubmit} loading={loading} style={{ marginTop: spacing.sm }} />
          </View>

          <Text style={styles.api} numberOfLines={1}>
            API: {API_BASE_URL}
          </Text>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.mist },
  flex: { flex: 1 },
  scroll: { flexGrow: 1, justifyContent: "center", padding: spacing.xl },
  brand: { alignItems: "center", marginBottom: spacing.xxl },
  mark: {
    width: 64,
    height: 64,
    borderRadius: 20,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.lg,
  },
  markPlus: { color: colors.white, fontSize: 40, fontWeight: "800", marginTop: -4 },
  brandName: { ...t.display },
  brandSub: { ...t.caption, marginTop: spacing.xs },
  form: {
    backgroundColor: colors.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.line,
    padding: spacing.xl,
  },
  error: {
    color: colors.coral,
    fontSize: 13,
    fontWeight: "600",
    marginBottom: spacing.md,
  },
  api: { ...t.caption, textAlign: "center", marginTop: spacing.xl, opacity: 0.7 },
});
