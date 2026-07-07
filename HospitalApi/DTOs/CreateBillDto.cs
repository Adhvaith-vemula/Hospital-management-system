using System.ComponentModel.DataAnnotations;

namespace HospitalApi.DTOs;

public class CreateBillDto
{
    [Required]
    public int PatientId { get; set; }
    public string? ConsultingDoctorId { get; set; }
    public string ConsultationDescription { get; set; } = string.Empty;
    public decimal ConsultationAmount { get; set; }

    public string RoomDescription { get; set; } = string.Empty;
    public decimal RoomAmount { get; set; }

    public string VaccineDescription { get; set; } = string.Empty;
    public decimal VaccineAmount { get; set; }

    public string ExtraDescription { get; set; } = string.Empty;
    public decimal ExtraAmount { get; set; }
}