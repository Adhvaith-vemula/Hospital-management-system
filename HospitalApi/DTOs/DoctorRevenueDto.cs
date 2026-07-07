namespace HospitalApi.DTOs;

// Represents a single doctor's revenue summary
public class DoctorRevenueDto
{
    public string DoctorEmail { get; set; } = string.Empty;
    public decimal TotalRevenue { get; set; }
    public int BillCount { get; set; }
}