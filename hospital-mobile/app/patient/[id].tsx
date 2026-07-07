import React, { useCallback, useState } from "react";
import { FlatList, RefreshControl, StyleSheet, Text, View } from "react-native";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { Button, Card, Divider, EmptyState, IdChip, LoadingScreen, OfflineBanner } from "@/components/ui";
import { getBillsByPatient, getPatient } from "@/api/endpoints";
import { apiErrorMessage, isNetworkError } from "@/api/client";
import { readCache, savedAgo, writeCache } from "@/lib/cache";
import { patientTypeColor } from "@/lib/roleColor";
import { ageFrom, formatCurrency, formatDate, formatDateTime, patientTypeLabel } from "@/lib/format";
import type { Bill, Patient } from "@/types";
import { colors, spacing, type as t } from "@/theme";

export default function PatientDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const patientId = Number(id);
  const router = useRouter();

  const [patient, setPatient] = useState<Patient | null>(null);
  const [bills, setBills] = useState<Bill[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [staleAt, setStaleAt] = useState<number | null>(null);

  const load = useCallback(
    async (opts: { silent?: boolean } = {}) => {
      if (!Number.isFinite(patientId)) {
        setError("Invalid patient.");
        setLoading(false);
        return;
      }
      if (!opts.silent) setLoading(true);
      setError(null);
      try {
        const [p, b] = await Promise.all([getPatient(patientId), getBillsByPatient(patientId)]);
        setPatient(p);
        setBills(b);
        setStaleAt(null);
        void writeCache(`patient:${patientId}`, p);
        void writeCache(`bills:${patientId}`, b);
      } catch (e) {
        if (isNetworkError(e)) {
          const cp = await readCache<Patient>(`patient:${patientId}`);
          const cb = await readCache<Bill[]>(`bills:${patientId}`);
          if (cp) {
            setPatient(cp.data);
            setBills(cb?.data ?? []);
            setStaleAt(cp.savedAt);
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
    [patientId]
  );

  useFocusEffect(
    useCallback(() => {
      load({ silent: !!patient });
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [patientId])
  );

  if (loading && !patient) return <LoadingScreen />;

  if (error && !patient) {
    return (
      <EmptyState title="Couldn't load patient" message={error} tone="error" actionLabel="Try again" onAction={() => load()} />
    );
  }

  const pc = patient ? patientTypeColor(patient.patientType) : { color: colors.primary, soft: colors.primarySoft };
  const total = bills.reduce((sum, b) => sum + b.totalAmount, 0);

  return (
    <View style={styles.screen}>
      <FlatList
        data={bills}
        keyExtractor={(b) => String(b.id)}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => {
              setRefreshing(true);
              load({ silent: true });
            }}
            tintColor={colors.primary}
          />
        }
        ListHeaderComponent={
          <View>
            {staleAt ? <OfflineBanner savedAgo={savedAgo(staleAt)} /> : null}

            {patient ? (
              <Card railColor={pc.color} style={styles.headerCard}>
                <Text style={t.title}>
                  {patient.firstName} {patient.lastName}
                </Text>
                <View style={styles.chips}>
                  <IdChip value={patient.patientUniqueId} />
                  <View style={[styles.typePill, { backgroundColor: pc.soft }]}>
                    <Text style={[styles.typeText, { color: pc.color }]}>{patientTypeLabel(patient.patientType)}</Text>
                  </View>
                </View>
                <Divider />
                <InfoRow label="Gender" value={patient.gender} />
                <InfoRow label="Date of birth" value={`${formatDate(patient.dateOfBirth)}${ageFrom(patient.dateOfBirth) != null ? `  ·  ${ageFrom(patient.dateOfBirth)} yrs` : ""}`} />
                <InfoRow label="Phone" value={patient.phoneNumber} />
                {patient.address ? <InfoRow label="Address" value={patient.address} /> : null}
                <InfoRow label="Registered" value={formatDate(patient.registeredAt)} />
              </Card>
            ) : null}

            <View style={styles.billsHeader}>
              <Text style={t.label}>BILLS</Text>
              {bills.length ? <Text style={styles.billsTotal}>Total {formatCurrency(total)}</Text> : null}
            </View>
          </View>
        }
        renderItem={({ item }) => <BillCard bill={item} />}
        ListEmptyComponent={
          <EmptyState title="No bills yet" message="Create the first bill for this patient." />
        }
        ListFooterComponent={
          <Button
            label="New bill"
            onPress={() => router.push({ pathname: "/bill/new", params: { patientId: String(patientId) } })}
            style={{ marginTop: spacing.lg }}
          />
        }
      />
    </View>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

function BillCard({ bill }: { bill: Bill }) {
  const lines: { label: string; desc: string; amount: number }[] = [
    { label: "Consultation", desc: bill.consultationDescription, amount: bill.consultationAmount },
    { label: "Room", desc: bill.roomDescription, amount: bill.roomAmount },
    { label: "Vaccine", desc: bill.vaccineDescription, amount: bill.vaccineAmount },
    { label: "Extra", desc: bill.extraDescription, amount: bill.extraAmount },
  ].filter((l) => l.amount > 0 || l.desc);

  return (
    <Card style={styles.billCard}>
      <View style={styles.billTop}>
        <Text style={styles.billDate}>{formatDateTime(bill.createdAt)}</Text>
        <Text style={styles.billTotal}>{formatCurrency(bill.totalAmount)}</Text>
      </View>
      {lines.length ? <Divider /> : null}
      {lines.map((l, i) => (
        <View key={i} style={styles.lineRow}>
          <View style={styles.lineLeft}>
            <Text style={styles.lineLabel}>{l.label}</Text>
            {l.desc ? <Text style={styles.lineDesc}>{l.desc}</Text> : null}
          </View>
          <Text style={styles.lineAmount}>{formatCurrency(l.amount)}</Text>
        </View>
      ))}
    </Card>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.mist },
  list: { padding: spacing.lg, paddingBottom: spacing.xxl },
  headerCard: { marginBottom: spacing.lg },
  chips: { flexDirection: "row", alignItems: "center", gap: spacing.sm, marginTop: spacing.md },
  typePill: { paddingHorizontal: 10, paddingVertical: 3, borderRadius: 999 },
  typeText: { fontSize: 11, fontWeight: "700" },
  infoRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: spacing.xs },
  infoLabel: { ...t.caption },
  infoValue: { ...t.body, fontWeight: "600", flexShrink: 1, textAlign: "right", marginLeft: spacing.lg },

  billsHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: spacing.md },
  billsTotal: { ...t.caption, fontWeight: "700", color: colors.primary },

  billCard: { marginBottom: spacing.md },
  billTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  billDate: { ...t.caption },
  billTotal: { ...t.heading, color: colors.primary },
  lineRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start", paddingVertical: spacing.xs },
  lineLeft: { flex: 1, marginRight: spacing.md },
  lineLabel: { ...t.body, fontWeight: "600" },
  lineDesc: { ...t.caption },
  lineAmount: { ...t.body },
});
