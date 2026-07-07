/**
 * TypeScript shapes mirroring the ASP.NET Core API DTOs.
 * ASP.NET serializes PascalCase C# properties to camelCase JSON by default.
 */

export type Role = "Admin" | "Doctor" | "Receptionist" | "BillingStaff";

export interface AuthUser {
  token: string;
  email: string;
  role: string;
}

// PatientType enum is serialized as a number: 0 = Outpatient, 1 = Inpatient
export enum PatientType {
  Outpatient = 0,
  Inpatient = 1,
}

export interface Patient {
  id: number;
  patientUniqueId: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string; // ISO date (yyyy-MM-dd)
  gender: string;
  phoneNumber: string;
  address: string;
  patientType: PatientType;
  registeredAt: string;
}

export interface CreatePatientPayload {
  firstName: string;
  lastName: string;
  dateOfBirth: string; // yyyy-MM-dd
  gender: string;
  phoneNumber: string;
  address: string;
  patientType: PatientType;
}

export interface Bill {
  id: number;
  patientId: number;
  patientUniqueId: string;
  patientName: string;
  consultationDescription: string;
  consultationAmount: number;
  roomDescription: string;
  roomAmount: number;
  vaccineDescription: string;
  vaccineAmount: number;
  extraDescription: string;
  extraAmount: number;
  totalAmount: number;
  createdAt: string;
}

export interface CreateBillPayload {
  patientId: number;
  consultingDoctorId?: string | null;
  consultationDescription: string;
  consultationAmount: number;
  roomDescription: string;
  roomAmount: number;
  vaccineDescription: string;
  vaccineAmount: number;
  extraDescription: string;
  extraAmount: number;
}

export interface RevenueDataPoint {
  period: string;
  revenue: number;
}

export interface DoctorRevenue {
  doctorEmail: string;
  totalRevenue: number;
  billCount: number;
}

export interface AnalyticsResponse {
  totalRevenue: number;
  billCount: number;
  totalDoctors: number;
  revenueOverTime: RevenueDataPoint[];
  doctorBreakdown: DoctorRevenue[] | null;
}

export interface UnassignedBill {
  id: number;
  patientId: number;
  patientName: string;
  totalAmount: number;
  createdAt: string;
}

export interface Doctor {
  id: string;
  email: string;
}

export interface StaffUser {
  id: string;
  email: string;
  role: string;
}

export interface CreateUserPayload {
  email: string;
  password: string;
  role: string;
}
