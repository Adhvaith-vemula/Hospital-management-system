using HospitalApi.Models;

namespace HospitalApi.DTOs;

public class PatientResponseDto
{
    public int Id { get; set; }

    // The auto-generated unique ID (e.g., KRL-260001)
    public string PatientUniqueId { get; set; } = string.Empty;

    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public DateOnly DateOfBirth { get; set; }
    public string Gender { get; set; } = string.Empty;
    public string PhoneNumber { get; set; } = string.Empty;
    public string Address { get; set; } = string.Empty;

    // Outpatient or Inpatient
    public PatientType PatientType { get; set; }

    public DateTime RegisteredAt { get; set; }
}