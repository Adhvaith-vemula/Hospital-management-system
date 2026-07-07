using System.ComponentModel.DataAnnotations;

namespace HospitalApi.DTOs;

public class ResetPasswordDto
{
    [Required]
    [MinLength(6)]
    public string NewPassword { get; set; } = string.Empty;
}