import { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router";
import { useReactToPrint } from "react-to-print";
import axiosClient from "../api/axiosClient";
import { useAuth } from "../context/AuthContext";

interface Patient {
  id: number;
  patientUniqueId: string;
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: string;
  phoneNumber: string;
  address: string;
  patientType: string;
  registeredAt: string;
}

interface ChargeItem {
  description: string;
  amount: number;
}

interface BillRecord {
  id: number;
  totalAmount: number;
  consultationDescription: string;
  consultationAmount: number;
  roomDescription: string;
  roomAmount: number;
  vaccineDescription: string;
  vaccineAmount: number;
  extraDescription: string;
  extraAmount: number;
  createdAt: string;
}

export default function BillingPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const invoiceRef = useRef<HTMLDivElement>(null);

  const [patient, setPatient] = useState<Patient | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [bills, setBills] = useState<BillRecord[]>([]);
  // State for the doctors list and selected doctor
  const [doctors, setDoctors] = useState<{ id: string; email: string }[]>([]);
  const [selectedDoctorId, setSelectedDoctorId] = useState("");

  const [consultation, setConsultation] = useState<ChargeItem>({
    description: "General Consultation",
    amount: 0,
  });
  const [roomCharges, setRoomCharges] = useState<ChargeItem>({
    description: "Room Charges",
    amount: 0,
  });
  const [vaccines, setVaccines] = useState<ChargeItem>({
    description: "",
    amount: 0,
  });
  const [extra, setExtra] = useState<ChargeItem>({
    description: "",
    amount: 0,
  });

  const total =
    consultation.amount + roomCharges.amount + vaccines.amount + extra.amount;

  const handlePrint = useReactToPrint({
    contentRef: invoiceRef,
    documentTitle: () =>
      `Invoice_${patient?.patientUniqueId ?? "unknown"}_${new Date().toISOString().split("T")[0]}`,
    pageStyle: `
      @page { size: A4; margin: 20mm; }
      @media print {
        body { -webkit-print-color-adjust: exact; }
      }
    `,
  });

  const handleSaveAndPrint = async () => {
    if (user?.role !== "Doctor" && !selectedDoctorId) {
      return;
    }

    const billData = {
      patientId: parseInt(id!),
      consultationDescription: consultation.description,
      consultationAmount: consultation.amount,
      roomDescription: roomCharges.description,
      roomAmount: roomCharges.amount,
      vaccineDescription: vaccines.description,
      vaccineAmount: vaccines.amount,
      extraDescription: extra.description,
      extraAmount: extra.amount,
      ...(user?.role !== "Doctor" && { consultingDoctorId: selectedDoctorId }),
    };

    setSaving(true);
    try {
      await axiosClient.post("/api/bills", billData);
      const res = await axiosClient.get(`/api/bills/patient/${id}`);
      setBills(res.data);
      handlePrint();
    } catch {
      setError("Failed to save bill.");
    } finally {
      setSaving(false);
    }
  };

  useEffect(() => {
    Promise.all([
      axiosClient.get(`/api/patients/${id}`),
      axiosClient.get(`/api/bills/patient/${id}`),
    ])
      .then(([patientRes, billsRes]) => {
        setPatient(patientRes.data);
        setBills(billsRes.data);
        setLoading(false);
      })
      .catch(() => {
        setError("Patient not found.");
        setLoading(false);
      });
  }, [id]);

  // Fetch the list of doctors on component mount
  useEffect(() => {
    const fetchDoctors = async () => {
      try {
        const res = await axiosClient.get("/api/doctors");
        setDoctors(res.data);
      } catch (err) {
        console.error("Failed to fetch doctors", err);
      }
    };
    fetchDoctors();
  }, []);

  if (loading) return <div style={{ padding: 20 }}>Loading patient...</div>;
  if (error && !patient)
    return (
      <div style={{ padding: 20 }}>
        <p style={{ color: "red" }}>{error}</p>
        <button
          onClick={() => navigate("/patients")}
          style={{ padding: "8px 16px" }}
        >
          Back to Patients
        </button>
      </div>
    );
  if (!patient) return null;

  return (
    <div style={{ padding: 20 }}>
      <button
        onClick={() => navigate("/patients")}
        style={{ marginBottom: 16, padding: "8px 16px" }}
      >
        Back to Patients
      </button>

      <h2>
        Billing - {patient.firstName} {patient.lastName} ({patient.patientUniqueId})
      </h2>

      {error && <p style={{ color: "red" }}>{error}</p>}

      <div
        style={{
          border: "1px solid #ccc",
          padding: 16,
          marginBottom: 24,
          borderRadius: 4,
        }}
      >
        <h3 style={{ marginTop: 0 }}>Enter Charges</h3>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              <th style={formThStyle}>Charge Type</th>
              <th style={formThStyle}>Description</th>
              <th style={formThStyle}>Amount (INR)</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td style={formTdStyle}>Consultation Fee</td>
              <td style={formTdStyle}>
                <input
                  value={consultation.description}
                  onChange={(e) =>
                    setConsultation((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  style={inputStyle}
                />
              </td>
              <td style={formTdStyle}>
                <input
                  type="number"
                  min="0"
                  value={consultation.amount || ""}
                  onChange={(e) =>
                    setConsultation((prev) => ({
                      ...prev,
                      amount: parseFloat(e.target.value) || 0,
                    }))
                  }
                  style={inputStyle}
                />
              </td>
            </tr>
            <tr>
              <td style={formTdStyle}>Room Charges</td>
              <td style={formTdStyle}>
                <input
                  value={roomCharges.description}
                  onChange={(e) =>
                    setRoomCharges((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  style={inputStyle}
                />
              </td>
              <td style={formTdStyle}>
                <input
                  type="number"
                  min="0"
                  value={roomCharges.amount || ""}
                  onChange={(e) =>
                    setRoomCharges((prev) => ({
                      ...prev,
                      amount: parseFloat(e.target.value) || 0,
                    }))
                  }
                  style={inputStyle}
                />
              </td>
            </tr>
            <tr>
              <td style={formTdStyle}>Vaccines</td>
              <td style={formTdStyle}>
                <input
                  placeholder="e.g. Hepatitis B, Tetanus"
                  value={vaccines.description}
                  onChange={(e) =>
                    setVaccines((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  style={inputStyle}
                />
              </td>
              <td style={formTdStyle}>
                <input
                  type="number"
                  min="0"
                  value={vaccines.amount || ""}
                  onChange={(e) =>
                    setVaccines((prev) => ({
                      ...prev,
                      amount: parseFloat(e.target.value) || 0,
                    }))
                  }
                  style={inputStyle}
                />
              </td>
            </tr>
            <tr>
              <td style={formTdStyle}>Extra / Miscellaneous</td>
              <td style={formTdStyle}>
                <input
                  placeholder="e.g. Lab tests, X-ray"
                  value={extra.description}
                  onChange={(e) =>
                    setExtra((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  style={inputStyle}
                />
              </td>
              <td style={formTdStyle}>
                <input
                  type="number"
                  min="0"
                  value={extra.amount || ""}
                  onChange={(e) =>
                    setExtra((prev) => ({
                      ...prev,
                      amount: parseFloat(e.target.value) || 0,
                    }))
                  }
                  style={inputStyle}
                />
              </td>
            </tr>
          </tbody>
        </table>
        <div
          style={{
            textAlign: "right",
            marginTop: 12,
            fontSize: 18,
            fontWeight: "bold",
          }}
        >
          Total: INR {total.toFixed(2)}
        </div>
      </div>
        {/* Show doctor dropdown only for non-Doctor users */}
        {user?.role !== "Doctor" && (
          <div style={{ marginBottom: 24 }}>
            <label htmlFor="consultingDoctor">Consulting Doctor</label>
            <select
              id="consultingDoctor"
              value={selectedDoctorId}
              onChange={(e) => setSelectedDoctorId(e.target.value)}
              required
              style={{ ...inputStyle, marginTop: 6 }}
            >
              <option value="">-- Select a Doctor --</option>
              {doctors.map((doc) => (
                <option key={doc.id} value={doc.id}>
                  {doc.email}
                </option>
              ))}
            </select>
          </div>
        )}
        
      <div style={{ display: "flex", gap: 12, marginBottom: 24 }}>
        <button
          
          onClick={handleSaveAndPrint}
          disabled={total === 0 || saving || (user?.role !== "Doctor" && !selectedDoctorId)}
          style={{
            padding: "10px 24px",
            fontSize: 16,
            cursor:
              total === 0 || saving || (user?.role !== "Doctor" && !selectedDoctorId)
                ? "not-allowed"
                : "pointer",
          }}
        >
          {saving ? "Saving..." : "Save & Print Invoice"}
        </button>
        <button
          onClick={handlePrint}
          disabled={total === 0}
          style={{
            padding: "10px 24px",
            fontSize: 16,
            cursor: total === 0 ? "not-allowed" : "pointer",
          }}
        >
          Print Only
        </button>
      </div>

      <div
        ref={invoiceRef}
        style={{
          border: "1px solid #ccc",
          padding: 32,
          maxWidth: 700,
          margin: "0 auto",
          fontFamily: "serif",
        }}
      >
        <div style={{ textAlign: "center", marginBottom: 24 }}>
          <h1 style={{ margin: 0 }}>Ravi Children's Hospital</h1>
          <p style={{ margin: "4px 0", color: "#555" }}>
            Korutla, Jagtial District, Telangana
          </p>
          <p style={{ margin: "4px 0", color: "#555" }}>
            Phone: +91-9849257959
          </p>
          <hr />
        </div>

        <h2 style={{ textAlign: "center", marginBottom: 16 }}>
          Patient Bill / Invoice
        </h2>

        <table style={{ width: "100%", marginBottom: 16 }}>
          <tbody>
            <tr>
              <td>
                <strong>Patient ID:</strong> {patient.patientUniqueId}
              </td>
              <td>
                <strong>Date:</strong>{" "}
                {new Date().toLocaleDateString("en-IN")}
              </td>
            </tr>
            <tr>
              <td>
                <strong>Name:</strong> {patient.firstName} {patient.lastName}
              </td>
              <td>
                <strong>Gender:</strong> {patient.gender}
              </td>
            </tr>
            <tr>
              <td>
                <strong>Phone:</strong> {patient.phoneNumber}
              </td>
              <td>
                <strong>Type:</strong> {patient.patientType}
              </td>
            </tr>
            <tr>
              <td colSpan={2}>
                <strong>Address:</strong> {patient.address}
              </td>
            </tr>
          </tbody>
        </table>

        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            marginBottom: 16,
          }}
        >
          <thead>
            <tr>
              <th style={invoiceThStyle}>S.No</th>
              <th style={invoiceThStyle}>Description</th>
              <th style={{ ...invoiceThStyle, textAlign: "right" }}>
                Amount (INR)
              </th>
            </tr>
          </thead>
          <tbody>
            {[consultation, roomCharges, vaccines, extra]
              .filter((item) => item.amount > 0)
              .map((item, index) => (
                <tr key={index}>
                  <td style={invoiceTdStyle}>{index + 1}</td>
                  <td style={invoiceTdStyle}>
                    {item.description || "N/A"}
                  </td>
                  <td style={{ ...invoiceTdStyle, textAlign: "right" }}>
                    {item.amount.toFixed(2)}
                  </td>
                </tr>
              ))}
          </tbody>
          <tfoot>
            <tr>
              <td
                colSpan={2}
                style={{
                  ...invoiceTdStyle,
                  fontWeight: "bold",
                  textAlign: "right",
                  borderTop: "2px solid #333",
                }}
              >
                Total
              </td>
              <td
                style={{
                  ...invoiceTdStyle,
                  fontWeight: "bold",
                  textAlign: "right",
                  borderTop: "2px solid #333",
                }}
              >
                {total.toFixed(2)}
              </td>
            </tr>
          </tfoot>
        </table>

        <div
          style={{
            marginTop: 40,
            display: "flex",
            justifyContent: "space-between",
          }}
        >
          <div>
            <p>____________________</p>
            <p>Authorized Signature</p>
          </div>
          <div>
            <p>____________________</p>
            <p>Patient / Attendant</p>
          </div>
        </div>

        <p
          style={{
            textAlign: "center",
            marginTop: 32,
            fontSize: 12,
            color: "#888",
          }}
        >
          Thank you for choosing Ravi Children's Hospital. Get well soon!
        </p>
      </div>

      {bills.length > 0 && (
        <div style={{ marginTop: 32 }}>
          <h3>Billing History</h3>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                <th style={formThStyle}>Date</th>
                <th style={formThStyle}>Consultation</th>
                <th style={formThStyle}>Room</th>
                <th style={formThStyle}>Vaccines</th>
                <th style={formThStyle}>Extra</th>
                <th style={formThStyle}>Total (INR)</th>
              </tr>
            </thead>
            <tbody>
              {bills.map((bill) => (
                <tr key={bill.id}>
                  <td style={formTdStyle}>
                    {new Date(bill.createdAt).toLocaleDateString("en-IN")}
                  </td>
                  <td style={formTdStyle}>
                    {bill.consultationAmount.toFixed(2)}
                  </td>
                  <td style={formTdStyle}>
                    {bill.roomAmount.toFixed(2)}
                  </td>
                  <td style={formTdStyle}>
                    {bill.vaccineAmount.toFixed(2)}
                  </td>
                  <td style={formTdStyle}>
                    {bill.extraAmount.toFixed(2)}
                  </td>
                  <td style={formTdStyle}>
                    <strong>{bill.totalAmount.toFixed(2)}</strong>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

const formThStyle = {
  borderBottom: "2px solid #ccc",
  textAlign: "left" as const,
  padding: 8,
};

const formTdStyle = {
  borderBottom: "1px solid #eee",
  padding: 8,
};

const inputStyle = {
  width: "100%",
  padding: 6,
  boxSizing: "border-box" as const,
};

const invoiceThStyle = {
  borderBottom: "2px solid #333",
  textAlign: "left" as const,
  padding: 8,
};

const invoiceTdStyle = {
  borderBottom: "1px solid #ddd",
  padding: 8,
};
