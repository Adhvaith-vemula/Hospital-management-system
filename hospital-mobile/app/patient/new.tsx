import React, { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text } from "react-native";
import { useRouter } from "expo-router";
import { Button, Field } from "@/components/ui";
import { Select } from "@/components/Select";
import { createPatient } from "@/api/endpoints";
import { apiErrorMessage } from "@/api/client";
import { canRegisterPatient } from "@/lib/roles";
import { isValidDateString } from "@/lib/format";
import { useAuth } from "@/context/AuthContext";
import { PatientType, type CreatePatientPayload } from "@/types";
import { colors, spacing, type as t } from "@/theme";

export default function RegisterPatientScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const allowed = canRegisterPatient(user?.role);

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [dob, setDob] = useState("");
  const [gender, setGender] = useState<string | null>(null);
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [type, setType] = useState<PatientType | null>(PatientType.Outpatient);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  function validate(): CreatePatientPayload | null {
    const e: Record<string, string> = {};
    if (!firstName.trim()) e.firstName = "First name is required.";
    if (!lastName.trim()) e.lastName = "Last name is required.";
    if (!dob.trim()) e.dob = "Date of birth is required.";
    else if (!isValidDateString(dob.trim())) e.dob = "Use the format YYYY-MM-DD.";
    if (!gender) e.gender = "Select a gender.";
    if (!phone.trim()) e.phone = "Phone number is required.";
    if (type == null) e.type = "Select a patient type.";
    setErrors(e);
    if (Object.keys(e).length) return null;
    return {
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      dateOfBirth: dob.trim(),
      gender: gender as string,
      phoneNumber: phone.trim(),
      address: address.trim(),
      patientType: type as PatientType,
    };
  }

  async function onSubmit() {
    setFormError(null);
    const payload = validate();
    if (!payload) return;
    setSubmitting(true);
    try {
      const created = await createPatient(payload);
      router.replace(`/patient/${created.id}`);
    } catch (err) {
      setFormError(apiErrorMessage(err, "Couldn't register the patient."));
    } finally {
      setSubmitting(false);
    }
  }

  if (!allowed) {
    return (
      <ScrollView contentContainerStyle={styles.denied}>
        <Text style={t.heading}>Not available for your role</Text>
        <Text style={[t.caption, { textAlign: "center", marginTop: spacing.sm }]}>
          Only Admin and Receptionist can register patients.
        </Text>
        <Button label="Go back" variant="secondary" onPress={() => router.back()} style={{ marginTop: spacing.lg }} />
      </ScrollView>
    );
  }

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === "ios" ? "padding" : undefined}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Field label="First name" value={firstName} onChangeText={setFirstName} placeholder="Ravi" error={errors.firstName} maxLength={100} />
        <Field label="Last name" value={lastName} onChangeText={setLastName} placeholder="Kumar" error={errors.lastName} maxLength={100} />
        <Field
          label="Date of birth"
          value={dob}
          onChangeText={setDob}
          placeholder="YYYY-MM-DD"
          keyboardType="numbers-and-punctuation"
          autoCapitalize="none"
          error={errors.dob}
          hint="Example: 1990-05-21"
        />
        <Select
          label="Gender"
          value={gender}
          onChange={setGender}
          error={errors.gender}
          options={[
            { label: "Male", value: "Male" },
            { label: "Female", value: "Female" },
            { label: "Other", value: "Other" },
          ]}
        />
        <Field
          label="Phone number"
          value={phone}
          onChangeText={setPhone}
          placeholder="9876543210"
          keyboardType="phone-pad"
          error={errors.phone}
          maxLength={15}
        />
        <Field
          label="Address"
          value={address}
          onChangeText={setAddress}
          placeholder="Street, city"
          multiline
          maxLength={500}
        />
        <Select
          label="Patient type"
          value={type}
          onChange={setType}
          error={errors.type}
          options={[
            { label: "Outpatient", value: PatientType.Outpatient },
            { label: "Inpatient", value: PatientType.Inpatient },
          ]}
        />

        {formError ? <Text style={styles.formError}>{formError}</Text> : null}

        <Button label="Register patient" onPress={onSubmit} loading={submitting} style={{ marginTop: spacing.sm }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.mist },
  content: { padding: spacing.lg, paddingBottom: spacing.xxl },
  denied: { flexGrow: 1, alignItems: "center", justifyContent: "center", padding: spacing.xl },
  formError: { color: colors.coral, fontSize: 13, fontWeight: "600", marginBottom: spacing.md },
});
