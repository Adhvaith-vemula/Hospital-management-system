namespace HospitalApi.DTOs;

// Outgoing response shape returned by the Users API
public class UserResponseDto
{
    public string Id { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Role { get; set; } = string.Empty;
}