import { useEffect, useState } from "react";
import axiosClient from "../api/axiosClient";
import { useAuth } from "../context/AuthContext";

// Shape of each staff member returned by the API
interface StaffMember {
  id: string;
  email: string;
  role: string;
}

// Maps each caller role to the roles they can assign
const ROLE_OPTIONS: Record<string, string[]> = {
  Admin: ["Doctor", "Receptionist", "BillingStaff"],
  Doctor: ["Receptionist", "BillingStaff"],
};

export default function StaffPage() {
  const { user } = useAuth();
  // Staff list and loading state
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Add-staff form state
  const [showForm, setShowForm] = useState(false);
  const [newEmail, setNewEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newRole, setNewRole] = useState("");
  const [saving, setSaving] = useState(false);

  // Inline role-editing state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editRole, setEditRole] = useState("");

    // Track which staff row is showing the password reset input
  const [resetingId, setResetingId] = useState<string | null>(null);
  const [resetPassword, setResetPassword] = useState("");

  // Filter role options based on the current user's role
  const allowedRoles = user ? ROLE_OPTIONS[user.role] || [] : [];

  // Fetch the list of staff the current user can manage
  const fetchStaff = async () => {
    try {
      const res = await axiosClient.get("/api/users");
      setStaff(res.data);
      setError("");
    } catch {
      setError("Failed to load staff.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStaff();
  }, []);
    const handleCreate = async () => {
    // Validate all fields are filled
    if (!newEmail || !newPassword || !newRole) {
      setError("All fields are required.");
      return;
    }
    setSaving(true);
    try {
      // POST the new staff member to the API
      await axiosClient.post("/api/users", {
        email: newEmail,
        password: newPassword,
        role: newRole,
      });
      // Reset the form fields and hide the form
      setNewEmail("");
      setNewPassword("");
      setNewRole("");
      setShowForm(false);
      setError("");
      await fetchStaff();
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to create staff.");
    } finally {
      setSaving(false);
    }
  };
    const handleUpdateRole = async (id: string) => {
    try {
      // PUT the new role to the API
      await axiosClient.put(`/api/users/${id}/role`, { role: editRole });
      setEditingId(null);
      setEditRole("");
      setError("");
      await fetchStaff();
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to update role.");
    }
  };

  const handleDelete = async (id: string, email: string) => {
    // Show a confirmation dialog before deleting
    if (!window.confirm(`Delete staff member ${email}? This cannot be undone.`))
      return;
    try {
      await axiosClient.delete(`/api/users/${id}`);
      setError("");
      await fetchStaff();
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to delete staff.");
    }
      
  };
  const handleResetPassword = async (id: string) => {
    if (!resetPassword) {
      setError("Password is required.");
      return;
    }
    try {
      await axiosClient.put(`/api/users/${id}/password`, {
        newPassword: resetPassword,
      });
      // Clear the inline input and show a success message
      setResetingId(null);
      setResetPassword("");
      setError("");
      alert("Password reset successfully.");
    } catch (err: any) {
      setError(err.response?.data?.message || "Failed to reset password.");
    }
  };
    if (loading) return <div style={{ padding: 20 }}>Loading staff...</div>;

  return (
    <div style={{ padding: 20 }}>
      {/* Page header with title and Add Staff toggle */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 20,
        }}
      >
        <h1>Staff Management</h1>
        <button
          onClick={() => setShowForm(!showForm)}
          style={{ padding: "8px 16px" }}
        >
          {showForm ? "Cancel" : "Add Staff"}
        </button>
      </div>

      {/* Error message display */}
      {error && <p style={{ color: "red", marginBottom: 12 }}>{error}</p>}

      {/* Collapsible add-staff form */}
      {showForm && (
        <div
          style={{
            border: "1px solid #ccc",
            padding: 16,
            marginBottom: 24,
            borderRadius: 4,
          }}
        >
          <h3 style={{ marginTop: 0 }}>Add New Staff</h3>
          <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
            <input
              placeholder="Email"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              style={{ padding: 8, flex: 1, minWidth: 200 }}
            />
            <input
              type="password"
              placeholder="Password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              style={{ padding: 8, flex: 1, minWidth: 200 }}
            />
            {/* Role dropdown filtered by the caller's allowed roles */}
            <select
              value={newRole}
              onChange={(e) => setNewRole(e.target.value)}
              style={{ padding: 8, minWidth: 150 }}
            >
              <option value="">Select Role</option>
              {allowedRoles.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
            <button
              onClick={handleCreate}
              disabled={saving}
              style={{ padding: "8px 16px" }}
            >
              {saving ? "Creating..." : "Create"}
            </button>
          </div>
        </div>
      )}

      {/* Staff table */}
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th style={thStyle}>Email</th>
            <th style={thStyle}>Role</th>
            <th style={thStyle}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {staff.length === 0 ? (
            <tr>
              <td
                colSpan={3}
                style={{ ...tdStyle, textAlign: "center", color: "#888" }}
              >
                No staff members found.
              </td>
            </tr>
          ) : (
            staff.map((s) => (
              <tr key={s.id}>
                <td style={tdStyle}>{s.email}</td>
                <td style={tdStyle}>
                  {/* Show dropdown when editing, badge when not */}
                  {editingId === s.id ? (
                    <div style={{ display: "flex", gap: 8 }}>
                      <select
                        value={editRole}
                        onChange={(e) => setEditRole(e.target.value)}
                        style={{ padding: 4 }}
                      >
                        <option value="">Select Role</option>
                        {allowedRoles.map((r) => (
                          <option key={r} value={r}>
                            {r}
                          </option>
                        ))}
                      </select>
                      <button
                        onClick={() => handleUpdateRole(s.id)}
                        style={{ padding: "4px 8px" }}
                      >
                        Save
                      </button>
                      <button
                        onClick={() => setEditingId(null)}
                        style={{ padding: "4px 8px" }}
                      >
                        Cancel
                      </button>
                    </div>
                  ) : (
                    <span
                      style={{
                        padding: "2px 8px",
                        borderRadius: 4,
                        backgroundColor: getRoleBadgeColor(s.role),
                        color: "#fff",
                        fontSize: 13,
                      }}
                    >
                      {s.role}
                    </span>
                  )}
                </td>
                                <td style={tdStyle}>
                  <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                    <button
                      onClick={() => {
                        setEditingId(s.id);
                        setEditRole(s.role);
                      }}
                      style={{ padding: "4px 12px" }}
                    >
                      Edit Role
                    </button>
                    {/* Reset Password button triggers inline input */}
                    <button
                      onClick={() => {
                        setResetingId(s.id);
                        setResetPassword("");
                      }}
                      style={{ padding: "4px 12px" }}
                    >
                      Reset Password
                    </button>
                    <button
                      onClick={() => handleDelete(s.id, s.email)}
                      style={{
                        padding: "4px 12px",
                        backgroundColor: "#e74c3c",
                        color: "#fff",
                        border: "none",
                        borderRadius: 4,
                        cursor: "pointer",
                      }}
                    >
                      Delete
                    </button>
                    {/* Inline password reset input shown when this row is active */}
                    {resetingId === s.id && (
                      <div
                        style={{
                          display: "flex",
                          gap: 8,
                          width: "100%",
                          marginTop: 8,
                        }}
                      >
                        <input
                          type="password"
                          placeholder="New password"
                          value={resetPassword}
                          onChange={(e) => setResetPassword(e.target.value)}
                          style={{ padding: 4, flex: 1 }}
                        />
                        <button
                          onClick={() => handleResetPassword(s.id)}
                          style={{ padding: "4px 8px" }}
                        >
                          Save
                        </button>
                        <button
                          onClick={() => setResetingId(null)}
                          style={{ padding: "4px 8px" }}
                        >
                          Cancel
                        </button>
                      </div>
                    )}
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
// Returns a background color for each role badge
function getRoleBadgeColor(role: string): string {
  switch (role) {
    case "Admin":
      return "#e74c3c";
    case "Doctor":
      return "#3498db";
    case "Receptionist":
      return "#2ecc71";
    case "BillingStaff":
      return "#f39c12";
    default:
      return "#95a5a6";
  }
}

const thStyle = {
  borderBottom: "2px solid #ccc",
  textAlign: "left" as const,
  padding: 8,
};

const tdStyle = {
  borderBottom: "1px solid #eee",
  padding: 8,
};