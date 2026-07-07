import { api } from "./client";
import type {
  AnalyticsResponse,
  AuthUser,
  Bill,
  CreateBillPayload,
  CreatePatientPayload,
  CreateUserPayload,
  Doctor,
  Patient,
  PatientType,
  StaffUser,
  UnassignedBill,
} from "@/types";

/** Typed wrappers over the ASP.NET Core endpoints, matching the web app's calls. */

// ---- Auth ----
export async function login(email: string, password: string): Promise<AuthUser> {
  const res = await api.post("/api/auth/login", { email, password });
  return res.data as AuthUser;
}

// ---- Patients ----
export async function getPatients(params: {
  search?: string;
  type?: PatientType;
}): Promise<Patient[]> {
  const res = await api.get("/api/patients", {
    params: {
      search: params.search || undefined,
      type: params.type ?? undefined,
    },
  });
  return res.data as Patient[];
}

export async function getPatient(id: number): Promise<Patient> {
  const res = await api.get(`/api/patients/${id}`);
  return res.data as Patient;
}

export async function createPatient(payload: CreatePatientPayload): Promise<Patient> {
  const res = await api.post("/api/patients", payload);
  return res.data as Patient;
}

// ---- Bills ----
export async function getBillsByPatient(patientId: number): Promise<Bill[]> {
  const res = await api.get(`/api/bills/patient/${patientId}`);
  return res.data as Bill[];
}

export async function createBill(payload: CreateBillPayload): Promise<Bill> {
  const res = await api.post("/api/bills", payload);
  return res.data as Bill;
}

export async function assignDoctor(billId: number, consultingDoctorId: string): Promise<void> {
  await api.patch(`/api/bills/${billId}/assign-doctor`, { consultingDoctorId });
}

// ---- Analytics ----
export async function getRevenue(
  period: "daily" | "monthly" | "yearly"
): Promise<AnalyticsResponse> {
  const res = await api.get("/api/analytics/revenue", { params: { period } });
  return res.data as AnalyticsResponse;
}

export async function getUnassignedBills(): Promise<UnassignedBill[]> {
  const res = await api.get("/api/analytics/unassigned-bills");
  return res.data as UnassignedBill[];
}

// ---- Doctors ----
export async function getDoctors(): Promise<Doctor[]> {
  const res = await api.get("/api/doctors");
  return res.data as Doctor[];
}

// ---- Staff / Users ----
export async function getUsers(): Promise<StaffUser[]> {
  const res = await api.get("/api/users");
  return res.data as StaffUser[];
}

export async function createUser(payload: CreateUserPayload): Promise<StaffUser> {
  const res = await api.post("/api/users", payload);
  return res.data as StaffUser;
}

export async function resetUserPassword(id: string, newPassword: string): Promise<void> {
  await api.put(`/api/users/${id}/password`, { newPassword });
}
