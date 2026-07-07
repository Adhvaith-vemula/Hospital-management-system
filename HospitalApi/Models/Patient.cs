using System.ComponentModel.DataAnnotations;

namespace HospitalApi.Models;

// Represents a patient record in the hospital database
public class Patient
{
    public int Id { get; set; }

    [Required]
    [MaxLength(20)]
    public string PatientUniqueId { get; set; } = string.Empty;

    [Required]
    [MaxLength(100)]
    public string FirstName { get; set; } = string.Empty;

    [Required]
    [MaxLength(100)]
    public string LastName { get; set; } = string.Empty;

    public DateOnly DateOfBirth { get; set; }

    [Required]
    [MaxLength(10)]
    public string Gender { get; set; } = string.Empty;

    [Required]
    [MaxLength(15)]
    public string PhoneNumber { get; set; } = string.Empty;

    [MaxLength(500)]
    public string Address { get; set; } = string.Empty;

    // Uses the PatientType enum to distinguish OP/IP
    public PatientType PatientType { get; set; }

    public DateTime RegisteredAt { get; set; } = DateTime.UtcNow;

    // Foreign key linking to the Identity user who registered this patient
    [Required]
    public string RegisteredById { get; set; } = string.Empty;
}