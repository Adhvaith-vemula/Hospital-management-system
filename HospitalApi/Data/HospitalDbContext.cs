
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using HospitalApi.Models;

namespace HospitalApi.Data;

// Database context that combines Identity tables with hospital-specific tables
public class HospitalDbContext : IdentityDbContext
{
    public HospitalDbContext(DbContextOptions<HospitalDbContext> options) : base(options) { }

    // Adds a Patients table alongside the Identity tables
    public DbSet<Patient> Patients => Set<Patient>();
    public DbSet<Bill> Bills => Set<Bill>();

    protected override void OnModelCreating(ModelBuilder builder)
    {
        // Let Identity configure its own tables first
        base.OnModelCreating(builder);

        // Configure Patient entity properties
        builder.Entity<Patient>(entity =>
        {
            // Ensure no two patients share the same unique ID
            entity.HasIndex(p => p.PatientUniqueId).IsUnique();

            // Store the enum as a readable string instead of an integer
            entity.Property(p => p.PatientType).HasConversion<string>();
        });

        // Configure Bill entity properties and relationships
        builder.Entity<Bill>(entity =>
        {
            // Relationship to Patient
            entity.HasOne(b => b.Patient)
                .WithMany()
                .HasForeignKey(b => b.PatientId);

            // Relationship to Consulting Doctor
            entity.HasOne(b => b.ConsultingDoctor)
                .WithMany()
                .HasForeignKey(b => b.ConsultingDoctorId)
                .OnDelete(DeleteBehavior.SetNull);
        });
    }
}
