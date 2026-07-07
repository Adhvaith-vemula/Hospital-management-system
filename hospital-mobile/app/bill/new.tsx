import React, { useEffect, useMemo, useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Button, Card, Field } from "@/components/ui";
import { Select } from "@/components/Select";
import { createBill, getDoctors } from "@/api/endpoints";
import { apiErrorMessage } from "@/api/client";
import { mustPickConsultingDoctor } from "@/lib/roles";
import { formatCurrency } from "@/lib/format";
import { useAuth } from "@/context/AuthContext";
import type { CreateBillPayload, Doctor } from "@/types";
import { colors, spacing, type as t } from "@/theme";

interface LineState {
  desc: string;
  amount: string;
}

const empty: LineState = { desc: "", amount: "" };

export default function NewBillScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const { patientId } = useLocalSearchParams<{ patientId: string }>();
  const pid = Number(patientId);

  const needDoctor = mustPickConsultingDoctor(user?.role);

  const [consultation, setConsultation] = useState<LineState>(empty);
  const [room, setRoom] = useState<LineState>(empty);
  const [vaccine, setVaccine] = useState<LineState>(empty);
  const [extra, setExtra] = useState<LineState>(empty);

  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [doctorId, setDoctorId] = useState<string | null>(null);
  const [doctorsError, setDoctorsError] = useState<string | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Load doctors for the consulting-doctor picker (non-doctor roles only).
  useEffect(() => {
    if (!needDoctor) return;
    (async () => {
      try {
        setDoctors(await getDoctors());
      } catch (e) {
        setDoctorsError(apiErrorMessage(e, "Couldn't load doctors."));
      }
    })();
  }, [needDoctor]);

  const num = (s: string) => {
    const n = parseFloat(s);
    return Number.isFinite(n) && n > 0 ? n : 0;
  };

  const total = useMemo(
    () => num(consultation.amount) + num(room.amount) + num(vaccine.amount) + num(extra.amount),
    [consultation.amount, room.amount, vaccine.amount, extra.amount]
  );

  function validate(): CreateBillPayload | null {
    const e: Record<string, string> = {};
    if (total <= 0) e.total = "Add at least one charge greater than zero.";
    if (needDoctor && !doctorId) e.doctor = "Select the consulting doctor.";
    setErrors(e);
    if (Object.keys(e).length) return null;
    return {
      patientId: pid,
      consultingDoctorId: needDoctor ? doctorId : null,
      consultationDescription: consultation.desc.trim(),
      consultationAmount: num(consultation.amount),
      roomDescription: room.desc.trim(),
      roomAmount: num(room.amount),
      vaccineDescription: vaccine.desc.trim(),
      vaccineAmount: num(vaccine.amount),
      extraDescription: extra.desc.trim(),
      extraAmount: num(extra.amount),
    };
  }

  async function onSubmit() {
    setFormError(null);
    const payload = validate();
    if (!payload) return;
    setSubmitting(true);
    try {
      await createBill(payload);
      router.back();
    } catch (err) {
      setFormError(apiErrorMessage(err, "Couldn't create the bill."));
    } finally {
      setSubmitting(false);
    }
  }

  if (!Number.isFinite(pid)) {
    return (
      <View style={styles.denied}>
        <Text style={t.heading}>Missing patient</Text>
        <Button label="Go back" variant="secondary" onPress={() => router.back()} style={{ marginTop: spacing.lg }} />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {needDoctor ? (
          <Select
            label="Consulting doctor"
            placeholder={doctorsError ?? "Select doctor"}
            value={doctorId}
            onChange={setDoctorId}
            error={errors.doctor}
            options={doctors.map((d) => ({ label: d.email, value: d.id }))}
          />
        ) : (
          <Card style={styles.selfCard}>
            <Text style={t.caption}>You'll be recorded as the consulting doctor for this bill.</Text>
          </Card>
        )}

        <ChargeGroup title="Consultation" state={consultation} onChange={setConsultation} />
        <ChargeGroup title="Room" state={room} onChange={setRoom} />
        <ChargeGroup title="Vaccine" state={vaccine} onChange={setVaccine} />
        <ChargeGroup title="Extra" state={extra} onChange={setExtra} />

        {errors.total ? <Text style={styles.formError}>{errors.total}</Text> : null}

        <Card style={styles.totalCard}>
          <Text style={styles.totalLabel}>TOTAL</Text>
          <Text style={styles.totalValue}>{formatCurrency(total)}</Text>
        </Card>

        {formError ? <Text style={styles.formError}>{formError}</Text> : null}

        <Button label="Create bill" onPress={onSubmit} loading={submitting} style={{ marginTop: spacing.sm }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function ChargeGroup({
  title,
  state,
  onChange,
}: {
  title: string;
  state: LineState;
  onChange: (s: LineState) => void;
}) {
  return (
    <Card style={styles.group}>
      <Text style={styles.groupTitle}>{title}</Text>
      <Field
        label="Description"
        value={state.desc}
        onChangeText={(desc) => onChange({ ...state, desc })}
        placeholder={`${title} details (optional)`}
        maxLength={200}
      />
      <Field
        label="Amount (₹)"
        value={state.amount}
        onChangeText={(amount) => onChange({ ...state, amount: amount.replace(/[^0-9.]/g, "") })}
        placeholder="0"
        keyboardType="decimal-pad"
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.mist },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  denied: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.mist },
  selfCard: { marginBottom: spacing.lg, backgroundColor: colors.primarySoft, borderColor: colors.primarySoft },
  group: { marginBottom: spacing.lg },
  groupTitle: { ...t.heading, marginBottom: spacing.md },
  totalCard: {
    marginTop: spacing.sm,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: colors.ink,
    borderColor: colors.ink,
  },
  totalLabel: { color: "#9FC4BE", fontSize: 13, fontWeight: "700", letterSpacing: 0.3 },
  totalValue: { color: colors.white, fontSize: 22, fontWeight: "800" },
  formError: { color: colors.coral, fontSize: 13, fontWeight: "600", marginVertical: spacing.sm },
});
