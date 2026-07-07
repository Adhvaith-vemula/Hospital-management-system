import { useState, type SyntheticEvent} from "react";
import { useNavigate } from "react-router";
import axiosClient from "../api/axiosClient";

export default function RegisterPatientPage() {
  const navigate = useNavigate();
  // Form state with default values
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    dateOfBirth: "",
    gender: "Male",
    phoneNumber: "",
    address: "",
    patientType: 0,
  });
  const [error, setError] = useState("");
  const [createdId, setCreatedId] = useState("");

  // Update form state when any input changes
  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: name === "patientType" ? parseInt(value) : value,
    }));
  };

  // Submit the form to the patient registration endpoint
  const handleSubmit = async (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    try {
      const response = await axiosClient.post("/api/patients", form);
      setCreatedId(response.data.patientUniqueId);
    } catch {
      setError("Failed to register patient. Check your inputs.");
    }
  };

  // Show success screen after registration
  if (createdId) {
    return (
      <div style={{ maxWidth: 500, margin: "80px auto", padding: 20 }}>
        <h2>Patient Registered Successfully</h2>
        <p>
          Patient ID: <strong>{createdId}</strong>
        </p>
        <button onClick={() => navigate("/patients")} style={{ padding: "8px 16px" }}>
          Back to Patients
        </button>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: 500, margin: "40px auto", padding: 20 }}>
      <h2>Register New Patient</h2>
      {error && <p style={{ color: "red" }}>{error}</p>}
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: 12 }}>
          <label>First Name</label>
          <br />
          <input name="firstName" value={form.firstName} onChange={handleChange} required style={{ width: "100%", padding: 8 }} />
        </div>
        <div style={{ marginBottom: 12 }}>
          <label>Last Name</label>
          <br />
          <input name="lastName" value={form.lastName} onChange={handleChange} required style={{ width: "100%", padding: 8 }} />
        </div>
        <div style={{ marginBottom: 12 }}>
          <label>Date of Birth</label>
          <br />
          <input name="dateOfBirth" type="date" value={form.dateOfBirth} onChange={handleChange} required style={{ width: "100%", padding: 8 }} />
        </div>
        <div style={{ marginBottom: 12 }}>
          <label>Gender</label>
          <br />
          <select name="gender" value={form.gender} onChange={handleChange} style={{ width: "100%", padding: 8 }}>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
            <option value="Other">Other</option>
          </select>
        </div>
        <div style={{ marginBottom: 12 }}>
          <label>Phone Number</label>
          <br />
          <input name="phoneNumber" value={form.phoneNumber} onChange={handleChange} required style={{ width: "100%", padding: 8 }} />
        </div>
        <div style={{ marginBottom: 12 }}>
          <label>Address</label>
          <br />
          <input name="address" value={form.address} onChange={handleChange} style={{ width: "100%", padding: 8 }} />
        </div>
        <div style={{ marginBottom: 12 }}>
          <label>Patient Type</label>
          <br />
          <select name="patientType" value={form.patientType} onChange={handleChange} style={{ width: "100%", padding: 8 }}>
            <option value={0}>Outpatient</option>
            <option value={1}>Inpatient</option>
          </select>
        </div>
        <button type="submit" style={{ padding: "8px 24px" }}>Register Patient</button>
      </form>
    </div>
  );
}