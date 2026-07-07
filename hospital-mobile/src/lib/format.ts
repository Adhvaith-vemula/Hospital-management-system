import { PatientType } from "@/types";

/** Format a number as Indian Rupees, e.g. 15000 -> "₹15,000.00". */
export function formatCurrency(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  try {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(safe);
  } catch {
    // Fallback if Intl currency data is unavailable on the device
    return "₹" + safe.toFixed(2);
  }
}

/** Compact currency for chart axes/labels, e.g. 15000 -> "₹15k". */
export function formatCompact(value: number): string {
  const safe = Number.isFinite(value) ? value : 0;
  if (safe >= 10000000) return "₹" + (safe / 10000000).toFixed(1) + "Cr";
  if (safe >= 100000) return "₹" + (safe / 100000).toFixed(1) + "L";
  if (safe >= 1000) return "₹" + (safe / 1000).toFixed(1) + "k";
  return "₹" + safe.toFixed(0);
}

/** yyyy-MM-dd or ISO -> "4 Jul 2026". */
export function formatDate(iso: string): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/** ISO -> "4 Jul 2026, 3:20 PM". */
export function formatDateTime(iso: string): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso;
  return d.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function patientTypeLabel(t: PatientType): string {
  return t === PatientType.Inpatient ? "Inpatient" : "Outpatient";
}

/** Age in whole years from a yyyy-MM-dd date of birth. */
export function ageFrom(dob: string): number | null {
  if (!dob) return null;
  const d = new Date(dob);
  if (isNaN(d.getTime())) return null;
  const now = new Date();
  let age = now.getFullYear() - d.getFullYear();
  const m = now.getMonth() - d.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < d.getDate())) age--;
  return age >= 0 && age < 200 ? age : null;
}

/** Basic yyyy-MM-dd validity check. */
export function isValidDateString(s: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(s);
  return !isNaN(d.getTime());
}
