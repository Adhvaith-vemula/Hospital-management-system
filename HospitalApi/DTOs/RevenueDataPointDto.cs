namespace HospitalApi.DTOs;

// Represents one data point on the revenue chart
public class RevenueDataPointDto
{
    public string Period { get; set; } = string.Empty;
    public decimal Revenue { get; set; }
}