namespace HospitalApi.DTOs;

public class AnalyticsResponseDto
{
    public decimal TotalRevenue { get; set; }
    public int BillCount { get; set; }
    // Count of unique consulting doctors with assigned bills
    public int TotalDoctors { get; set; }
    public List<RevenueDataPointDto> RevenueOverTime { get; set; } = new();
    public List<DoctorRevenueDto>? DoctorBreakdown { get; set; }
}