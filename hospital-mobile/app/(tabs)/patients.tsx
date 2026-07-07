import React, { useCallback, useEffect, useState } from "react";
import {
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { Card, EmptyState, IdChip, LoadingScreen, OfflineBanner } from "@/components/ui";
import { getPatients } from "@/api/endpoints";
import { apiErrorMessage, isNetworkError } from "@/api/client";
import { readCache, savedAgo, writeCache } from "@/lib/cache";
import { patientTypeColor } from "@/lib/roleColor";
import { canRegisterPatient } from "@/lib/roles";
import { ageFrom, formatDate, patientTypeLabel } from "@/lib/format";
import { useAuth } from "@/context/AuthContext";
import { PatientType, type Patient } from "@/types";
import { colors, radius, spacing, type as t } from "@/theme";

type Filter = "all" | PatientType.Outpatient | PatientType.Inpatient;

export default function PatientsScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<Filter>("all");
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [staleAt, setStaleAt] = useState<number | null>(null);

  const cacheKey = `patients:${filter}:${search.trim().toLowerCase()}`;

  const load = useCallback(
    async (opts: { silent?: boolean } = {}) => {
      if (!opts.silent) setLoading(true);
      setError(null);
      try {
        const type = filter === "all" ? undefined : filter;
        const data = await getPatients({ search: search.trim(), type });
        setPatients(data);
        setStaleAt(null);
        void writeCache(cacheKey, data);
      } catch (e) {
        if (isNetworkError(e)) {
          const cached = await readCache<Patient[]>(cacheKey);
          if (cached) {
            setPatients(cached.data);
            setStaleAt(cached.savedAt);
            setError(null);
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
    },
    [filter, search, cacheKey]
  );

  // Debounce search + refetch on filter change.
  useEffect(() => {
    const h = setTimeout(() => load({ silent: true }), 300);
    return () => clearTimeout(h);
  }, [search, filter, load]);

  // Initial load.
  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Refresh when returning to the tab (e.g. after registering a patient).
  useFocusEffect(
    useCallback(() => {
      load({ silent: true });
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [filter, search])
  );

  const onRefresh = () => {
    setRefreshing(true);
    load({ silent: true });
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <View style={styles.header}>
        <Text style={t.display}>Patients</Text>
        <Text style={t.caption}>{patients.length} shown</Text>
      </View>

      <View style={styles.searchBox}>
        <Ionicons name="search" size={18} color={colors.muted} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search name or KRL ID"
          placeholderTextColor={colors.muted}
          value={search}
          onChangeText={setSearch}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
        />
        {search ? (
          <Pressable onPress={() => setSearch("")} hitSlop={8}>
            <Ionicons name="close-circle" size={18} color={colors.muted} />
          </Pressable>
        ) : null}
      </View>

      <View style={styles.filters}>
        <FilterChip label="All" active={filter === "all"} onPress={() => setFilter("all")} />
        <FilterChip
          label="Outpatient"
          active={filter === PatientType.Outpatient}
          onPress={() => setFilter(PatientType.Outpatient)}
        />
        <FilterChip
          label="Inpatient"
          active={filter === PatientType.Inpatient}
          onPress={() => setFilter(PatientType.Inpatient)}
        />
      </View>

      {loading ? (
        <LoadingScreen />
      ) : (
        <FlatList
          data={patients}
          keyExtractor={(p) => String(p.id)}
          contentContainerStyle={styles.list}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
          ListHeaderComponent={staleAt ? <OfflineBanner savedAgo={savedAgo(staleAt)} /> : null}
          renderItem={({ item }) => (
            <PatientRow patient={item} onPress={() => router.push(`/patient/${item.id}`)} />
          )}
          ListEmptyComponent={
            error ? (
              <EmptyState title="Couldn't load patients" message={error} tone="error" actionLabel="Try again" onAction={() => load()} />
            ) : (
              <EmptyState
                title="No patients found"
                message={search || filter !== "all" ? "Try a different search or filter." : "Register the first patient to get started."}
              />
            )
          }
        />
      )}

      {canRegisterPatient(user?.role) ? (
        <Pressable style={styles.fab} onPress={() => router.push("/patient/new")} accessibilityLabel="Register patient">
          <Ionicons name="add" size={28} color={colors.white} />
        </Pressable>
      ) : null}
    </SafeAreaView>
  );
}

function PatientRow({ patient, onPress }: { patient: Patient; onPress: () => void }) {
  const pc = patientTypeColor(patient.patientType);
  const age = ageFrom(patient.dateOfBirth);
  return (
    <Pressable onPress={onPress} style={({ pressed }) => pressed && { opacity: 0.7 }}>
      <Card railColor={pc.color} style={styles.rowCard}>
        <View style={styles.rowTop}>
          <Text style={styles.name} numberOfLines={1}>
            {patient.firstName} {patient.lastName}
          </Text>
          <View style={[styles.typePill, { backgroundColor: pc.soft }]}>
            <Text style={[styles.typeText, { color: pc.color }]}>{patientTypeLabel(patient.patientType)}</Text>
          </View>
        </View>
        <View style={styles.rowMeta}>
          <IdChip value={patient.patientUniqueId} />
          <Text style={styles.metaText}>
            {patient.gender}
            {age != null ? ` · ${age} yrs` : ""} · {patient.phoneNumber}
          </Text>
        </View>
        <Text style={styles.registered}>Registered {formatDate(patient.registeredAt)}</Text>
      </Card>
    </Pressable>
  );
}

function FilterChip({ label, active, onPress }: { label: string; active: boolean; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={[styles.chip, active && styles.chipActive]}>
      <Text style={[styles.chipText, active && styles.chipTextActive]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.mist },
  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    flexDirection: "row",
    alignItems: "baseline",
    justifyContent: "space-between",
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    height: 46,
    marginHorizontal: spacing.lg,
    marginTop: spacing.md,
    gap: spacing.sm,
  },
  searchInput: { flex: 1, fontSize: 15, color: colors.ink },
  filters: { flexDirection: "row", gap: spacing.sm, paddingHorizontal: spacing.lg, marginTop: spacing.md },
  chip: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: 13, fontWeight: "600", color: colors.muted },
  chipTextActive: { color: colors.white },

  list: { padding: spacing.lg, paddingBottom: 96 },
  rowCard: { marginBottom: spacing.md },
  rowTop: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  name: { ...t.heading, flex: 1, marginRight: spacing.sm },
  typePill: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: radius.pill },
  typeText: { fontSize: 11, fontWeight: "700" },
  rowMeta: { flexDirection: "row", alignItems: "center", gap: spacing.sm, marginTop: spacing.md, flexWrap: "wrap" },
  metaText: { ...t.caption, flexShrink: 1 },
  registered: { ...t.caption, marginTop: spacing.sm, opacity: 0.8 },

  fab: {
    position: "absolute",
    right: spacing.lg,
    bottom: spacing.xl,
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: colors.ink,
    shadowOpacity: 0.25,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
    elevation: 5,
  },
});
