using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;

namespace HospitalApi.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class DoctorsController : ControllerBase
{
    private readonly UserManager<IdentityUser> _userManager;

    public DoctorsController(UserManager<IdentityUser> userManager)
    {
        _userManager = userManager;
    }

    [HttpGet]
    public async Task<IActionResult> GetDoctors()
    {
        // Query all users assigned the Doctor role
        var doctors = await _userManager.GetUsersInRoleAsync("Doctor");
        // Return only the id and email for each doctor
        var result = doctors.Select(d => new
        {
            id = d.Id,
            email = d.Email
        });
        return Ok(result);
    }
}