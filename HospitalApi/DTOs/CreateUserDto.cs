using System.ComponentModel.DataAnnotations;

namespace HospitalApi.DTOs;

// Incoming request shape for creating a new staff user
public class CreateUserDto
{
    [Required]
    [EmailAddress]
    public string Email { get; set; } = string.Empty;

    [Required]
    [MinLength(6)]
    public string Password { get; set; } = string.Empty;

    // Must match one of the four Identity roles
    [Required]
    public string Role { get; set; } = string.Empty;
}