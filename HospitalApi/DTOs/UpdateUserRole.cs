using System.ComponentModel.DataAnnotations;

namespace HospitalApi.DTOs;

// Incoming request shape for changing a user's role
public class UpdateUserRoleDto
{
    [Required]
    public string Role { get; set; } = string.Empty;
}