using System.Security.Claims;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using HospitalApi.DTOs;
using HospitalApi.Data;

namespace HospitalApi.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = "Admin,Doctor")]
public class AnalyticsController : ControllerBase
{
    private readonly HospitalDbContext _context;

    public AnalyticsController(HospitalDbContext context)
    {
        _context = context;
    }

    [HttpGet("revenue")]
    public async Task<IActionResult> GetRevenue([FromQuery] string period = "monthly")
    {
        // Extract the caller's role and ID from JWT claims
        var callerRole = User.FindFirstValue(ClaimTypes.Role) ?? "";
        var callerId = User.FindFirstValue(ClaimTypes.NameIdentifier) ?? "";

        // Base query: only bills with an assigned consulting doctor
        var query = _context.Bills
            .Include(b => b.ConsultingDoctor)
            .Where(b => b.ConsultingDoctorId != null);

        // Doctors only see their own bills
        if (callerRole == "Doctor")
        {
            query = query.Where(b => b.ConsultingDoctorId == callerId);
        }

        var bills = await query.ToListAsync();

        // Group revenue by the selected time period
        var grouped = period switch
        {
            "daily" => bills
                .Where(b => b.CreatedAt >= DateTime.UtcNow.AddDays(-30))
                .GroupBy(b => b.CreatedAt.ToString("yyyy-MM-dd"))
                .Select(g => new RevenueDataPointDto { Period = g.Key, Revenue = g.Sum(b => b.TotalAmount) })
                .OrderBy(r => r.Period)
                .ToList(),
            "yearly" => bills
                .GroupBy(b => b.CreatedAt.ToString("yyyy"))
                .Select(g => new RevenueDataPointDto { Period = g.Key, Revenue = g.Sum(b => b.TotalAmount) })
                .OrderBy(r => r.Period)
                .ToList(),
            _ => bills
                .Where(b => b.CreatedAt >= DateTime.UtcNow.AddMonths(-12))
                .GroupBy(b => b.CreatedAt.ToString("yyyy-MM"))
                .Select(g => new RevenueDataPointDto { Period = g.Key, Revenue = g.Sum(b => b.TotalAmount) })
                .OrderBy(r => r.Period)
                .ToList(),
        };

        // Build the response with summary stats
        var response = new AnalyticsResponseDto
        {
            TotalRevenue = bills.Sum(b => b.TotalAmount),
            BillCount = bills.Count,
            TotalDoctors = bills.Select(b => b.ConsultingDoctorId).Distinct().Count(),
            RevenueOverTime = grouped,
        };

        // Admins get a per-doctor revenue breakdown
        if (callerRole == "Admin")
        {
            response.DoctorBreakdown = bills
                .GroupBy(b => b.ConsultingDoctor?.Email ?? "Unknown")
                .Select(g => new DoctorRevenueDto
                {
                    DoctorEmail = g.Key,
                    TotalRevenue = g.Sum(b => b.TotalAmount),
                    BillCount = g.Count(),
                })
                .OrderByDescending(d => d.TotalRevenue)
                .ToList();
        }

        return Ok(response);
    }

    [HttpGet("leaderboard")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> GetLeaderboard()
    {
        // Fetch only bills with an assigned consulting doctor
        var bills = await _context.Bills
            .Include(b => b.ConsultingDoctor)
            .Where(b => b.ConsultingDoctorId != null)
            .ToListAsync();

        // Rank doctors by total revenue, take top 5
        var leaderboard = bills
            .GroupBy(b => b.ConsultingDoctor?.Email ?? "Unknown")
            .Select(g => new DoctorRevenueDto
            {
                DoctorEmail = g.Key,
                TotalRevenue = g.Sum(b => b.TotalAmount),
                BillCount = g.Count(),
            })
            .OrderByDescending(d => d.TotalRevenue)
            .Take(5)
            .ToList();

        return Ok(leaderboard);
    }
    [HttpGet("unassigned-bills")]
    [Authorize(Roles = "Admin")]
    public async Task<IActionResult> GetUnassignedBills()
    {
        var bills = await _context.Bills
            .Include(b => b.Patient)
            .Where(b => b.ConsultingDoctorId == null)
            .Select(b => new
            {
                b.Id,
                b.PatientId,
                PatientName = b.Patient.FirstName + " " + b.Patient.LastName,
                b.TotalAmount,
                b.CreatedAt
            })
            .OrderByDescending(b => b.CreatedAt)
            .ToListAsync();

        return Ok(bills);
    }
}
