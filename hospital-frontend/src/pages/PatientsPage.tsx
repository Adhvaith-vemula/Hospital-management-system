import { useEffect, useState } from "react";
import { Link } from "react-router";
import axiosClient from "../api/axiosClient";

interface Patient {
  id: number;
  patientUniqueId: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: string;
  phoneNumber: string;
  patientType: string;
  registeredAt: string;
}

export default function PatientsPage() {
  const [patients, setPatients] = useState<Patient[]>([]);
  // State for the search input and type filter dropdown
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("");

  // Re-fetch patients whenever search or typeFilter changes
  useEffect(() => {
    const params = new URLSearchParams();
    if (search) params.append("search", search);
    if (typeFilter) params.append("type", typeFilter);

    axiosClient
      .get(`/api/patients?${params.toString()}`)
      .then((res) => setPatients(res.data));
  }, [search, typeFilter]);

  return (
    <div style={{ padding: 20 }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 20,
        }}
      >
        <h1>Patients</h1>
        {/* <div>
          <span>
            {user?.email} ({user?.role})
          </span>{" "}
          <button onClick={logout}>Logout</button>
        </div> */}
      </div>
      {/* Search bar and patient type filter */}
      <div style={{ display: "flex", gap: 12, marginBottom: 16 }}>
        <input
          type="text"
          placeholder="Search by name or patient ID..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          style={{ padding: 8, flex: 1 }}
        />
        <select
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          style={{ padding: 8 }}
        >
          <option value="">All Types</option>
          <option value="Outpatient">Outpatient</option>
          <option value="Inpatient">Inpatient</option>
        </select>
      </div>
      <Link to="/patients/new">
        <button style={{ marginBottom: 16, padding: "8px 16px" }}>
          Register New Patient
        </button>
      </Link>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th style={thStyle}>Patient ID</th>
            <th style={thStyle}>Name</th>
            <th style={thStyle}>Gender</th>
            <th style={thStyle}>Phone</th>
            <th style={thStyle}>Type</th>
            <th style={thStyle}>Registered</th>
          </tr>
        </thead>
        <tbody>
          {patients.map((p) => (
            <tr key={p.id}>
              <td style={tdStyle}>
                <Link to={`/patients/${p.id}/billing`} style={{ color: "#0066cc" }}>
                        {p.patientUniqueId}
                    </Link>
                </td>
              <td style={tdStyle}>
                {p.firstName} {p.lastName}
              </td>
              <td style={tdStyle}>{p.gender}</td>
              <td style={tdStyle}>{p.phoneNumber}</td>
              <td style={tdStyle}>{p.patientType}</td>
              <td style={tdStyle}>
                {new Date(p.registeredAt).toLocaleDateString()}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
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