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
public class BillsController : ControllerBase
{
    private readonly HospitalDbContext _context;

    public BillsController(HospitalDbContext context)
    {
        _context = context;
    }

    [HttpPost]
    
public async Task<IActionResult> CreateBill([FromBody] CreateBillDto dto)
{
    var patient = await _context.Patients.FindAsync(dto.PatientId);
    if (patient == null)
    {
        return NotFound(new { message = "Patient not found." });
    }

    // Extract the identity claims we need upfront
    var callerId = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? "";
    var callerRole = User.FindFirstValue(ClaimTypes.Role) ?? "";

    var bill = new Bill
    {
        PatientId = dto.PatientId,
        ConsultationDescription = dto.ConsultationDescription,
        ConsultationAmount = dto.ConsultationAmount,
        RoomDescription = dto.RoomDescription,
        RoomAmount = dto.RoomAmount,
        VaccineDescription = dto.VaccineDescription,
        VaccineAmount = dto.VaccineAmount,
        ExtraDescription = dto.ExtraDescription,
        ExtraAmount = dto.ExtraAmount,
        TotalAmount = dto.ConsultationAmount + dto.RoomAmount + dto.VaccineAmount + dto.ExtraAmount,
        CreatedAt = DateTime.UtcNow,
        CreatedById = callerId, // Consolidated audit trail assignment
        ConsultingDoctorId = dto.ConsultingDoctorId // Fix: Map this from the incoming DTO!
    };

    // Role-based logic to auto-assign or validate ConsultingDoctorId
    if (callerRole == "Doctor")
    {
        bill.ConsultingDoctorId = callerId;
    }
    else
    {
        if (string.IsNullOrEmpty(bill.ConsultingDoctorId))
        {
            return BadRequest(new { message = "ConsultingDoctorId is required when not logged in as a Doctor." });
        }
    }

    _context.Bills.Add(bill);
    await _context.SaveChangesAsync();

    return CreatedAtAction(
        nameof(GetBillsByPatient), 
        new { patientId = bill.PatientId }, 
        MapToResponse(bill, patient)
    );
}


    [HttpGet("patient/{patientId}")]
    public async Task<IActionResult> GetBillsByPatient(int patientId)
    {
        var bills = await _context.Bills
            .Include(b => b.Patient)
            .Where(b => b.PatientId == patientId)
            .OrderByDescending(b => b.CreatedAt)
            .ToListAsync();

        var result = bills.Select(b => MapToResponse(b, b.Patient)).ToList();
        return Ok(result);
    }

    private static BillResponseDto MapToResponse(Bill b, Patient p) => new()
    {
        Id = b.Id,
        PatientId = b.PatientId,
        PatientUniqueId = p.PatientUniqueId,
        PatientName = $"{p.FirstName} {p.LastName}",
        ConsultationDescription = b.ConsultationDescription,
        ConsultationAmount = b.ConsultationAmount,
        RoomDescription = b.RoomDescription,
        RoomAmount = b.RoomAmount,
        VaccineDescription = b.VaccineDescription,
        VaccineAmount = b.VaccineAmount,
        ExtraDescription = b.ExtraDescription,
        ExtraAmount = b.ExtraAmount,
        TotalAmount = b.TotalAmount,
        CreatedAt = b.CreatedAt
    };
    [HttpPatch("{id}/assign-doctor")]
[Authorize(Roles = "Admin")]
public async Task<IActionResult> AssignDoctor(int id, [FromBody] AssignDoctorRequest request)
{
    var bill = await _context.Bills.FindAsync(id);
    if (bill == null) return NotFound();

    if (string.IsNullOrEmpty(request.ConsultingDoctorId))
        return BadRequest(new { message = "ConsultingDoctorId is required." });

    bill.ConsultingDoctorId = request.ConsultingDoctorId;
    await _context.SaveChangesAsync();

    return Ok(new { message = "Doctor assigned successfully." });
}

public class AssignDoctorRequest
{
    public string ConsultingDoctorId { get; set; } = string.Empty;
}
}