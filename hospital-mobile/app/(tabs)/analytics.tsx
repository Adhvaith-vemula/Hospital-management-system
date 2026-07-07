import React, { useCallback, useEffect, useState } from "react";
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Button, Card, Divider, EmptyState, LoadingScreen, OfflineBanner } from "@/components/ui";
import { Select } from "@/components/Select";
import { StatCard } from "@/components/StatCard";
import { RevenueChart } from "@/components/RevenueChart";
import {
  assignDoctor,
  getDoctors,
  getRevenue,
  getUnassignedBills,
} from "@/api/endpoints";
import { apiErrorMessage, isNetworkError } from "@/api/client";
import { readCache, savedAgo, writeCache } from "@/lib/cache";
import { canAssignDoctor, canSeeDoctorBreakdown } from "@/lib/roles";
import { formatCurrency, formatDate } from "@/lib/format";
import { useAuth } from "@/context/AuthContext";
import type { AnalyticsResponse, Doctor, UnassignedBill } from "@/types";
import { colors, radius, spacing, type as t } from "@/theme";

type Period = "daily" | "monthly" | "yearly";

export default function AnalyticsScreen() {
  const { user } = useAuth();
  const isAdmin = canSeeDoctorBreakdown(user?.role);
  const canAssign = canAssignDoctor(user?.role);

  const [period, setPeriod] = useState<Period>("monthly");
  const [data, setData] = useState<AnalyticsResponse | null>(null);
  const [unassigned, setUnassigned] = useState<UnassignedBill[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [staleAt, setStaleAt] = useState<number | null>(null);

  const loadAnalytics = useCallback(
    async (p: Period, opts: { silent?: boolean } = {}) => {
      if (!opts.silent) setLoading(true);
      setError(null);
      try {
        const res = await getRevenue(p);
        setData(res);
        setStaleAt(null);
        void writeCache(`analytics:${p}`, res);
      } catch (e) {
        if (isNetworkError(e)) {
          const cached = await readCache<AnalyticsResponse>(`analytics:${p}`);
          if (cached) {
            setData(cached.data);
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
    },
    []
  );

  const loadAdminExtras = useCallback(async () => {
    if (!canAssign) return;
    try {
      const [bills, docs] = await Promise.all([getUnassignedBills(), getDoctors()]);
      setUnassigned(bills);
      setDoctors(docs);
    } catch {
      // Non-fatal: the main analytics view still works.
    }
  }, [canAssign]);

  useEffect(() => {
    loadAnalytics(period, { silent: !!data });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [period]);

  useEffect(() => {
    loadAdminExtras();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    loadAnalytics(period, { silent: true });
    loadAdminExtras();
  };

  if (loading && !data) return <LoadingScreen label="Loading analytics…" />;

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} />}
      >
        <Text style={t.display}>Analytics</Text>
        <Text style={[t.caption, { marginBottom: spacing.lg }]}>
          {isAdmin ? "All assigned bills across the hospital" : "Revenue from bills assigned to you"}
        </Text>

        {staleAt ? <OfflineBanner savedAgo={savedAgo(staleAt)} /> : null}

        {error && !data ? (
          <EmptyState title="Couldn't load analytics" message={error} tone="error" actionLabel="Try again" onAction={() => loadAnalytics(period)} />
        ) : null}

        {data ? (
          <>
            <View style={styles.periodRow}>
              {(["daily", "monthly", "yearly"] as Period[]).map((p) => (
                <Pressable key={p} onPress={() => setPeriod(p)} style={[styles.periodChip, period === p && styles.periodChipActive]}>
                  <Text style={[styles.periodText, period === p && styles.periodTextActive]}>
                    {p[0].toUpperCase() + p.slice(1)}
                  </Text>
                </Pressable>
              ))}
            </View>

            <View style={styles.statsRow}>
              <StatCard label="Revenue" value={formatCurrency(data.totalRevenue)} accent={colors.primary} />
              <View style={{ width: spacing.md }} />
              <StatCard label="Bills" value={String(data.billCount)} accent={colors.amber} />
              <View style={{ width: spacing.md }} />
              <StatCard label="Doctors" value={String(data.totalDoctors)} accent={colors.coral} />
            </View>

            <Card style={styles.chartCard}>
              <Text style={[t.label, { marginBottom: spacing.md }]}>REVENUE OVER TIME</Text>
              <RevenueChart data={data.revenueOverTime} />
            </Card>

            {isAdmin && data.doctorBreakdown && data.doctorBreakdown.length > 0 ? (
              <Card style={styles.section}>
                <Text style={[t.label, { marginBottom: spacing.md }]}>REVENUE BY DOCTOR</Text>
                {data.doctorBreakdown.map((d, i) => (
                  <View key={i}>
                    {i > 0 ? <Divider /> : null}
                    <View style={styles.docRow}>
                      <View style={styles.docLeft}>
                        <Text style={styles.docEmail} numberOfLines={1}>{d.doctorEmail}</Text>
                        <Text style={t.caption}>{d.billCount} bill{d.billCount === 1 ? "" : "s"}</Text>
                      </View>
                      <Text style={styles.docRevenue}>{formatCurrency(d.totalRevenue)}</Text>
                    </View>
                  </View>
                ))}
              </Card>
            ) : null}

            {canAssign ? (
              <UnassignedSection
                bills={unassigned}
                doctors={doctors}
                onAssigned={(billId) => {
                  setUnassigned((prev) => prev.filter((b) => b.id !== billId));
                  loadAnalytics(period, { silent: true });
                }}
              />
            ) : null}
          </>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

function UnassignedSection({
  bills,
  doctors,
  onAssigned,
}: {
  bills: UnassignedBill[];
  doctors: Doctor[];
  onAssigned: (billId: number) => void;
}) {
  return (
    <Card style={styles.section}>
      <Text style={[t.label, { marginBottom: spacing.xs }]}>BACKFILL UNASSIGNED BILLS</Text>
      <Text style={[t.caption, { marginBottom: spacing.md }]}>
        Bills with no consulting doctor don't count toward revenue. Assign one to include them.
      </Text>
      {bills.length === 0 ? (
        <Text style={[t.body, { color: colors.primary, fontWeight: "600" }]}>All bills are assigned. ✓</Text>
      ) : (
        bills.map((b, i) => (
          <View key={b.id}>
            {i > 0 ? <Divider /> : null}
            <UnassignedRow bill={b} doctors={doctors} onAssigned={onAssigned} />
          </View>
        ))
      )}
    </Card>
  );
}

function UnassignedRow({
  bill,
  doctors,
  onAssigned,
}: {
  bill: UnassignedBill;
  doctors: Doctor[];
  onAssigned: (billId: number) => void;
}) {
  const [doctorId, setDoctorId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onSave() {
    if (!doctorId) {
      setError("Pick a doctor first.");
      return;
    }
    setError(null);
    setSaving(true);
    try {
      await assignDoctor(bill.id, doctorId);
      onAssigned(bill.id);
    } catch (e) {
      setError(apiErrorMessage(e, "Couldn't assign the doctor."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <View style={styles.unassigned}>
      <View style={styles.unassignedTop}>
        <Text style={styles.unassignedName} numberOfLines={1}>{bill.patientName}</Text>
        <Text style={styles.unassignedAmount}>{formatCurrency(bill.totalAmount)}</Text>
      </View>
      <Text style={t.caption}>{formatDate(bill.createdAt)}</Text>
      <View style={{ height: spacing.sm }} />
      <Select
        label="Consulting doctor"
        value={doctorId}
        onChange={setDoctorId}
        error={error ?? undefined}
        options={doctors.map((d) => ({ label: d.email, value: d.id }))}
      />
      <Button label="Assign doctor" onPress={onSave} loading={saving} variant="secondary" />
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.mist },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  periodRow: { flexDirection: "row", gap: spacing.sm, marginBottom: spacing.lg },
  periodChip: {
    flex: 1,
    paddingVertical: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: "center",
  },
  periodChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  periodText: { fontSize: 14, fontWeight: "600", color: colors.muted },
  periodTextActive: { color: colors.white },

  statsRow: { flexDirection: "row", marginBottom: spacing.lg },
  chartCard: { marginBottom: spacing.lg },
  section: { marginBottom: spacing.lg },

  docRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", paddingVertical: spacing.sm },
  docLeft: { flex: 1, marginRight: spacing.md },
  docEmail: { ...t.body, fontWeight: "600" },
  docRevenue: { ...t.heading, color: colors.primary },

  unassigned: { paddingVertical: spacing.sm },
  unassignedTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  unassignedName: { ...t.heading, flex: 1, marginRight: spacing.md },
  unassignedAmount: { ...t.body, fontWeight: "700", color: colors.coral },
});
