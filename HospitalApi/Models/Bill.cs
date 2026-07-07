using System.ComponentModel.DataAnnotations;
using Microsoft.AspNetCore.Identity;

namespace HospitalApi.Models;

public class Bill
{
    public int Id { get; set; }

    [Required]
    public int PatientId { get; set; }

    public Patient Patient { get; set; } = null!;

    [MaxLength(200)]
    public string ConsultationDescription { get; set; } = string.Empty;

    public decimal ConsultationAmount { get; set; }

    [MaxLength(200)]
    public string RoomDescription { get; set; } = string.Empty;

    public decimal RoomAmount { get; set; }

    [MaxLength(200)]
    public string VaccineDescription { get; set; } = string.Empty;

    public decimal VaccineAmount { get; set; }

    [MaxLength(200)]
    public string ExtraDescription { get; set; } = string.Empty;

    public decimal ExtraAmount { get; set; }

    public decimal TotalAmount { get; set; }

    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    [Required]
    // public string CreatedById { get; set; } = string.Empty;
    public string? CreatedById { get; set; }
    public IdentityUser? CreatedBy { get; set; }
    // Add these properties inside the Bill class, below existing properties
    public string? ConsultingDoctorId { get; set; }
    public IdentityUser? ConsultingDoctor { get; set; }
}