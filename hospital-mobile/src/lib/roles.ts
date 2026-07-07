/**
 * Front-end permission helpers that mirror the backend [Authorize] rules.
 * NOTE: these only control what UI is shown. The API still enforces every rule
 * via JWT claims, so hiding a button here is a convenience, not a security boundary.
 */

export const canViewAnalytics = (role?: string) =>
  role === "Admin" || role === "Doctor";

export const canManageStaff = (role?: string) =>
  role === "Admin" || role === "Doctor";

export const canRegisterPatient = (role?: string) =>
  role === "Admin" || role === "Receptionist";

export const canAssignDoctor = (role?: string) => role === "Admin";

export const canSeeDoctorBreakdown = (role?: string) => role === "Admin";

// When creating a bill, non-doctors must pick a consulting doctor; doctors are auto-assigned.
export const mustPickConsultingDoctor = (role?: string) => role !== "Doctor";

// Roles a caller is allowed to create/manage in the Staff screen (mirrors UsersController).
export const manageableRoles = (role?: string): string[] => {
  if (role === "Admin") return ["Doctor", "Receptionist", "BillingStaff"];
  if (role === "Doctor") return ["Receptionist", "BillingStaff"];
  return [];
};
