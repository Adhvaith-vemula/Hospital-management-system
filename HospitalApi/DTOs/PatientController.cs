using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using HospitalApi.Data;
using HospitalApi.DTOs;
using HospitalApi.Models;

namespace HospitalApi.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class PatientsController : ControllerBase
{
    private readonly HospitalDbContext _context;

    public PatientsController(HospitalDbContext context)
    {
        _context = context;
    }

    // POST /api/patients - Only Admin and Receptionist can register patients
    [HttpPost]
    [Authorize(Roles = "Admin,Receptionist")]
    public async Task<IActionResult> CreatePatient([FromBody] CreatePatientDto dto)
    {
        // Get the logged-in user's ID from the JWT token claims
        var userId = User.FindFirstValue(ClaimTypes.NameIdentifier)!;
        var uniqueId = await GeneratePatientUniqueId();

        var patient = new Patient
        {
            PatientUniqueId = uniqueId,
            FirstName = dto.FirstName,
            LastName = dto.LastName,
            DateOfBirth = dto.DateOfBirth,
            Gender = dto.Gender,
            PhoneNumber = dto.PhoneNumber,
            Address = dto.Address,
            PatientType = dto.PatientType,
            RegisteredAt = DateTime.UtcNow,
            RegisteredById = userId
        };

        _context.Patients.Add(patient);
        await _context.SaveChangesAsync();

        return CreatedAtAction(nameof(GetPatient), new { id = patient.Id }, MapToResponse(patient));
    }

    // GET /api/patients - Any authenticated user can view the patient list
    [HttpGet]
public async Task<IActionResult> GetPatients([FromQuery] string? search, [FromQuery] PatientType? type)
{
    // Start with all patients as a queryable
    var query = _context.Patients.AsQueryable();

    // Filter by search term across name and patient ID
    if (!string.IsNullOrWhiteSpace(search))
    {
        var searchLower = search.ToLower();
        query = query.Where(p =>
            p.FirstName.ToLower().Contains(searchLower) ||
            p.LastName.ToLower().Contains(searchLower) ||
            p.PatientUniqueId.ToLower().Contains(searchLower));
    }

    // Filter by patient type if provided
    if (type.HasValue)
    {
        query = query.Where(p => p.PatientType == type.Value);
    }

    var patients = await query
        .OrderByDescending(p => p.RegisteredAt)
        .Select(p => MapToResponse(p))
        .ToListAsync();

    return Ok(patients);
}

    // GET /api/patients/{id} - Any authenticated user can view a single patient
    [HttpGet("{id}")]
    public async Task<IActionResult> GetPatient(int id)
    {
        var patient = await _context.Patients.FindAsync(id);

        if (patient == null)
        {
            return NotFound();
        }

        return Ok(MapToResponse(patient));
    }

    // Generates a unique ID like KRL-260001 (KRL-YYNNNN)
    private async Task<string> GeneratePatientUniqueId()
    {
        // Get the last 2 digits of the current year
        var year = DateTime.UtcNow.Year % 100;
        var prefix = $"KRL-{year:D2}";

        // Find the last patient registered this year
        var lastPatient = await _context.Patients
            .Where(p => p.PatientUniqueId.StartsWith(prefix))
            .OrderByDescending(p => p.PatientUniqueId)
            .FirstOrDefaultAsync();

        var nextNumber = 1;

        if (lastPatient != null)
        {
            // Extract the sequence number and increment it
            var lastNumberStr = lastPatient.PatientUniqueId.Substring(prefix.Length);
            if (int.TryParse(lastNumberStr, out var lastNumber))
            {
                nextNumber = lastNumber + 1;
            }
        }

        return $"{prefix}{nextNumber:D4}";
    }

    // Maps a Patient entity to a PatientResponseDto
    private static PatientResponseDto MapToResponse(Patient p) => new()
    {
        Id = p.Id,
        PatientUniqueId = p.PatientUniqueId,
        FirstName = p.FirstName,
        LastName = p.LastName,
        DateOfBirth = p.DateOfBirth,
        Gender = p.Gender,
        PhoneNumber = p.PhoneNumber,
        Address = p.Address,
        PatientType = p.PatientType,
        RegisteredAt = p.RegisteredAt
    };
}