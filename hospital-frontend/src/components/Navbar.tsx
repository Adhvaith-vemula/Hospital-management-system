import { Link } from "react-router";
import { useAuth } from "../context/AuthContext";

export default function Navbar() {
  const { user, logout } = useAuth();
  // Don't render the navbar if no user is logged in
  if (!user) return null;

  return (
    <nav
      style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "12px 20px",
        backgroundColor: "#1a1a2e",
        color: "#fff",
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
        {/* Hospital name links back to the patients list */}
        <Link
          to="/patients"
          style={{
            color: "#fff",
            textDecoration: "none",
            fontWeight: "bold",
            fontSize: 18,
          }}
        >
          Ravi Children's Hospital
        </Link>
        <Link
          to="/patients"
          style={{ color: "#ccc", textDecoration: "none" }}
        >
          Patients
        </Link>
        {/* Only Admin and Doctor roles can see the Staff Management link */}
        {(user.role === "Admin" || user.role === "Doctor") && (
          <Link
            to="/staff"
            style={{ color: "#ccc", textDecoration: "none" }}
          >
            Staff Management
          </Link>
        )}
        {(user.role === "Admin" || user.role === "Doctor") && (
          <Link to="/analytics" style={{ color: "#ccc", textDecoration: "none" }}>
            Analytics
          </Link>
          )}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
        {/* Show the logged-in user's email and role */}
        <span>
          {user.email} ({user.role})
        </span>
        <button
          onClick={logout}
          style={{
            padding: "6px 12px",
            backgroundColor: "#e74c3c",
            color: "#fff",
            border: "none",
            borderRadius: 4,
            cursor: "pointer",
          }}
        >
          Logout
        </button>
      </div>
    </nav>
  );
}