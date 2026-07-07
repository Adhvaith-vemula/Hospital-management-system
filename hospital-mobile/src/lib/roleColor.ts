import { colors } from "@/theme";
import { PatientType } from "@/types";

/** Consistent accent color per role, used for avatars and badges. */
export function roleColor(role?: string): { color: string; soft: string } {
  switch (role) {
    case "Admin":
      return { color: colors.ink, soft: colors.primarySoft };
    case "Doctor":
      return { color: colors.primary, soft: colors.primarySoft };
    case "Receptionist":
      return { color: colors.amber, soft: colors.amberSoft };
    case "BillingStaff":
      return { color: colors.coral, soft: colors.coralSoft };
    default:
      return { color: colors.muted, soft: colors.mist };
  }
}

/** Outpatient = teal, Inpatient = coral (matches the patient-card left rail). */
export function patientTypeColor(type: PatientType): { color: string; soft: string } {
  return type === PatientType.Inpatient
    ? { color: colors.coral, soft: colors.coralSoft }
    : { color: colors.primary, soft: colors.primarySoft };
}
