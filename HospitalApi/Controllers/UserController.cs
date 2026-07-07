using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using HospitalApi.DTOs;

namespace HospitalApi.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin,Doctor")]
public class UsersController : ControllerBase
{
    private readonly UserManager<IdentityUser> _userManager;
    private readonly RoleManager<IdentityRole> _roleManager;

    // Maps each caller role to the roles it is allowed to manage
    private static readonly Dictionary<string, string[]> ManageableRoles = new()
    {
        { "Admin", new[] { "Doctor", "Receptionist", "BillingStaff" } },
        { "Doctor", new[] { "Receptionist", "BillingStaff" } }
    };

    public UsersController(UserManager<IdentityUser> userManager, RoleManager<IdentityRole> roleManager)
    {
        _userManager = userManager;
        _roleManager = roleManager;
    }

    // CRUD endpoints will be added below this line
        // Lists all users whose roles the caller is allowed to manage
    [HttpGet]
    public async Task<IActionResult> GetUsers()
    {
        var callerRole = GetCallerRole();
        if (!ManageableRoles.ContainsKey(callerRole))
            return Forbid();

        var allowedRoles = ManageableRoles[callerRole];
        var result = new List<UserResponseDto>();

        // Loop through each manageable role and collect matching users
        foreach (var role in allowedRoles)
        {
            var usersInRole = await _userManager.GetUsersInRoleAsync(role);
            foreach (var u in usersInRole)
            {
                // Avoid duplicate entries if a user appears in multiple roles
                if (!result.Any(r => r.Id == u.Id))
                {
                    result.Add(new UserResponseDto
                    {
                        Id = u.Id,
                        Email = u.Email ?? "",
                        Role = role
                    });
                }
            }
        }

        return Ok(result.OrderBy(u => u.Email));
    }

    // Creates a new user and assigns them to the specified role
    [HttpPost]
    public async Task<IActionResult> CreateUser([FromBody] CreateUserDto dto)
    {
        var callerRole = GetCallerRole();
        // Block the request if the caller cannot assign this role
        if (!CanManageRole(callerRole, dto.Role))
            return StatusCode(403, new { message = $"You cannot assign the {dto.Role} role." });

        var user = new IdentityUser { UserName = dto.Email, Email = dto.Email };
        var createResult = await _userManager.CreateAsync(user, dto.Password);

        if (!createResult.Succeeded)
        {
            var errors = string.Join(" ", createResult.Errors.Select(e => e.Description));
            return BadRequest(new { message = errors });
        }

        await _userManager.AddToRoleAsync(user, dto.Role);

        return CreatedAtAction(nameof(GetUsers), null, new UserResponseDto
        {
            Id = user.Id,
            Email = user.Email ?? "",
            Role = dto.Role
        });
    }
    [HttpPut("{id}/password")]
    public async Task<IActionResult> ResetPassword(string id, [FromBody] ResetPasswordDto dto)
    {
        var callerRole = GetCallerRole();
        var user = await _userManager.FindByIdAsync(id);
        if (user == null) return NotFound(new { message = "User not found." });

        // Check that the caller's role can manage the target user's role
        var roles = await _userManager.GetRolesAsync(user);
        var targetRole = roles.FirstOrDefault() ?? "";

        if (!CanManageRole(callerRole, targetRole))
            return StatusCode(403, new { message = "You cannot reset this user's password." });

        // Generate a reset token, then use it to set the new password
        var token = await _userManager.GeneratePasswordResetTokenAsync(user);
        var result = await _userManager.ResetPasswordAsync(user, token, dto.NewPassword);

        if (!result.Succeeded)
        {
            var errors = string.Join(" ", result.Errors.Select(e => e.Description));
            return BadRequest(new { message = errors });
        }

        return Ok(new { message = "Password reset successfully." });
    }

    // Reads the caller's role from the JWT claims
    private string GetCallerRole()
    {
        return User.FindFirstValue(ClaimTypes.Role) ?? "";
    }

    // Checks whether callerRole is allowed to manage targetRole
    private bool CanManageRole(string callerRole, string targetRole)
    {
        if (!ManageableRoles.ContainsKey(callerRole)) return false;
        return ManageableRoles[callerRole].Contains(targetRole);
    }
}