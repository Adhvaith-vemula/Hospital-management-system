import { BrowserRouter, Routes, Route, Navigate } from "react-router";
import { AuthProvider, useAuth } from "./context/AuthContext";
import LoginPage from "./pages/LoginPage";
import PatientsPage from "./pages/PatientsPage";
import RegisterPatientPage from "./pages/RegisterPatientPage";
import {type ReactNode } from "react";
import BillingPage from "./pages/BillingPage";
import AnalyticsPage from "./pages/AnalyticsPage";
// New imports for staff management and navigation
import StaffPage from "./pages/StaffPage";
import Navbar from "./components/Navbar";

// Redirect to /login if the user is not authenticated
function ProtectedRoute({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  if (!user) {
    return <Navigate to="/login" />;
  }
  return children;
}
// Guards routes that require a specific role
function RoleRoute({
  children,
  roles,
}: {
  children: ReactNode;
  roles: string[];
}) {
  const { user } = useAuth();
  // Redirect to login if no user is authenticated
  if (!user) return <Navigate to="/login" />;
  // Redirect to patients page if user's role is not in the allowed list
  if (!roles.includes(user.role)) return <Navigate to="/patients" />;
  return children;
}
// Define all routes inside AuthProvider so they can use useAuth
function AppRoutes() {
  const { user } = useAuth();
  return (
    <>
      {/* Render the Navbar on every page when logged in */}
      {user && <Navbar />}
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/patients"
          element={
            <ProtectedRoute>
              <PatientsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/patients/new"
          element={
            <ProtectedRoute>
              <RegisterPatientPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/patients/:id/billing"
          element={
            <ProtectedRoute>
              <BillingPage />
            </ProtectedRoute>
          }
        />
        {/* Staff route restricted to Admin and Doctor roles */}
        <Route
          path="/staff"
          element={
            <RoleRoute roles={["Admin", "Doctor"]}>
              <StaffPage />
            </RoleRoute>
          }
        />
        <Route path="*" element={<Navigate to="/login" />} />
        <Route
          path="/analytics"
          element={
          <RoleRoute roles={["Admin", "Doctor"]}>
            <AnalyticsPage />
          </RoleRoute>
          }
        />
      </Routes>
    </>
  );
}
export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}