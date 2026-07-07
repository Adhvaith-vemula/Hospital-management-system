namespace HospitalApi.DTOs;

public class BillResponseDto
{
    public int Id { get; set; }
    public int PatientId { get; set; }
    public string PatientUniqueId { get; set; } = string.Empty;
    public string PatientName { get; set; } = string.Empty;

    public string ConsultationDescription { get; set; } = string.Empty;
    public decimal ConsultationAmount { get; set; }

    public string RoomDescription { get; set; } = string.Empty;
    public decimal RoomAmount { get; set; }

    public string VaccineDescription { get; set; } = string.Empty;
    public decimal VaccineAmount { get; set; }

    public string ExtraDescription { get; set; } = string.Empty;
    public decimal ExtraAmount { get; set; }

    public decimal TotalAmount { get; set; }
    public DateTime CreatedAt { get; set; }
}