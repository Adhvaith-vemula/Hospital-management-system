using System.ComponentModel.DataAnnotations;

namespace HospitalApi.DTOs;

// Incoming data for the login endpoint
public class LoginDto
{
    [Required]
    [EmailAddress]
    public string Email { get; set; } = string.Empty;

    [Required]
    public string Password { get; set; } = string.Empty;
}