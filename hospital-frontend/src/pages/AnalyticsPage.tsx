import { useEffect, useState } from "react";
import axiosClient from "../api/axiosClient";
import { useAuth } from "../context/AuthContext";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import styles from "./AnalyticsPage.module.css";

// TypeScript interfaces matching the camelCase JSON from ASP.NET Core
interface RevenueDataPoint {
  period: string;
  revenue: number;
}

interface DoctorRevenue {
  doctorEmail: string;
  totalRevenue: number;
  billCount: number;
}

interface AnalyticsResponse {
  totalRevenue: number;
  billCount: number;
  totalDoctors: number;
  revenueOverTime: RevenueDataPoint[];
  doctorBreakdown: DoctorRevenue[] | null;
}
// Backfill state (Admin only)
interface UnassignedBill {
  id: number;
  patientName: string;
  totalAmount: number;
  createdAt: string;
}

interface Doctor {
  id: string;
  email: string;
}

export default function AnalyticsPage() {
  const { user } = useAuth();
  const [period, setPeriod] = useState("monthly");
  const [data, setData] = useState<AnalyticsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [unassignedBills, setUnassignedBills] = useState<UnassignedBill[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [assignments, setAssignments] = useState<Record<number, string>>({});

  // Fetch analytics data whenever the selected period changes
  const fetchAnalytics = async (selectedPeriod: string) => {
    setLoading(true);
    try {
      const res = await axiosClient.get(
        `/api/analytics/revenue?period=${selectedPeriod}`
      );
      setData(res.data);
      setError("");
    } catch {
      setError("Failed to load analytics.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics(period);
  }, [period]);

  useEffect(() => {
    if (user?.role === "Admin") {
      axiosClient.get("/api/analytics/unassigned-bills").then((res) => {
        setUnassignedBills(res.data);
      });
      axiosClient.get("/api/doctors").then((res) => {
        setDoctors(res.data);
      });
    }
  }, [user]);

  const handleAssign = async (billId: number) => {
    const doctorId = assignments[billId];
    if (!doctorId) return;

    try {
      await axiosClient.patch(`/api/bills/${billId}/assign-doctor`, {
        consultingDoctorId: doctorId,
      });
      setUnassignedBills((prev) => prev.filter((b) => b.id !== billId));
      fetchAnalytics(period);
    } catch {
      setError("Failed to assign doctor.");
    }
  };

  // Show loading state while data is being fetched
  if (loading) return <div className={styles.loading}>Loading analytics...</div>;

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>Analytics Dashboard</h1>
        <div className={styles.periodGroup}>
          {["daily", "monthly", "yearly"].map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={
                period === p ? styles.periodButtonActive : styles.periodButton
              }
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {error && <p className={styles.error}>{error}</p>}

      {data && (
        <>
          {/* Summary cards row */}
          <div className={styles.cardsRow}>
            <div className={styles.card}>
              <div className={styles.cardLabel}>Total Revenue</div>
              <div className={styles.cardValue}>
                ${data.totalRevenue.toFixed(2)}
              </div>
            </div>
            <div className={styles.card}>
              <div className={styles.cardLabel}>Total Doctors</div>
              <div className={styles.cardValue}>{data.totalDoctors}</div>
            </div>
            <div className={styles.card}>
              <div className={styles.cardLabel}>Total Bills</div>
              <div className={styles.cardValue}>{data.billCount}</div>
            </div>
          </div>

          {/* Bar chart section */}
          <div className={styles.chartSection}>
            <h3 className={styles.chartTitle}>
              Revenue Over Time ({period})
            </h3>
            {data.revenueOverTime.length === 0 ? (
              <div className={styles.emptyState}>
                No revenue data for this period.
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart
                  data={data.revenueOverTime}
                  margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="period" />
                  <YAxis tickFormatter={(value) => `$${value}`} />
                  <Tooltip
                    formatter={(value) => [
                      `$${Number(value ?? 0).toFixed(2)}`,
                      "Revenue",
                    ]}
                  />
                  <Bar dataKey="revenue" fill="#3498db" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Doctor breakdown table - Admin only */}
          {user?.role === "Admin" && data.doctorBreakdown && (
            <div className={styles.tableSection}>
              <h3 className={styles.tableTitle}>Revenue by Doctor</h3>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th className={styles.th}>Doctor</th>
                    <th className={styles.th}>Revenue</th>
                    <th className={styles.th}>Bills</th>
                  </tr>
                </thead>
                <tbody>
                  {data.doctorBreakdown.map((d) => (
                    <tr key={d.doctorEmail}>
                      <td className={styles.td}>{d.doctorEmail}</td>
                      <td className={styles.td}>
                        ${d.totalRevenue.toFixed(2)}
                      </td>
                      <td className={styles.td}>{d.billCount}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {user?.role === "Admin" && unassignedBills.length > 0 && (
            <div className={styles.tableSection} style={{ marginTop: "24px" }}>
                <h3 className={styles.tableTitle}>Backfill Unassigned Bills</h3>
                <table className={styles.table}>
                    <thead>
                        <tr>
                            <th className={styles.th}>Patient</th>
                            <th className={styles.th}>Amount</th>
                            <th className={styles.th}>Created</th>
                            <th className={styles.th}>Assign Doctor</th>
                            <th className={styles.th}>Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {unassignedBills.map((bill) => (
                            <tr key={bill.id}>
                                <td className={styles.td}>{bill.patientName}</td>
                                <td className={styles.td}>${bill.totalAmount.toFixed(2)}</td>
                                <td className={styles.td}>
                                    {new Date(bill.createdAt).toLocaleDateString()}
                                </td>
                                <td className={styles.td}>
                                    <select
                                        value={assignments[bill.id] || ""}
                                        onChange={(e) =>
                                            setAssignments((prev) => ({
                                                ...prev,
                                                [bill.id]: e.target.value,
                                            }))
                                        }
                                    >
                                        <option value="">Select doctor...</option>
                                        {doctors.map((doc) => (
                                            <option key={doc.id} value={doc.id}>
                                                {doc.email}
                                            </option>
                                        ))}
                                    </select>
                                </td>
                                <td className={styles.td}>
                                    <button
                                        onClick={() => handleAssign(bill.id)}
                                        disabled={!assignments[bill.id]}
                                    >
                                        Save
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            )}
        </>
      )}
    </div>
  );
}
