using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace HospitalApi.Migrations
{
    /// <inheritdoc />
    public partial class AddBillConsultingDoctor : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Bills_AspNetUsers_CreatedById",
                table: "Bills");

            migrationBuilder.AddColumn<string>(
                name: "ConsultingDoctorId",
                table: "Bills",
                type: "text",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_Bills_ConsultingDoctorId",
                table: "Bills",
                column: "ConsultingDoctorId");

            migrationBuilder.AddForeignKey(
                name: "FK_Bills_AspNetUsers_ConsultingDoctorId",
                table: "Bills",
                column: "ConsultingDoctorId",
                principalTable: "AspNetUsers",
                principalColumn: "Id",
                onDelete: ReferentialAction.SetNull);

            migrationBuilder.AddForeignKey(
                name: "FK_Bills_AspNetUsers_CreatedById",
                table: "Bills",
                column: "CreatedById",
                principalTable: "AspNetUsers",
                principalColumn: "Id",
                onDelete: ReferentialAction.Cascade);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Bills_AspNetUsers_ConsultingDoctorId",
                table: "Bills");

            migrationBuilder.DropForeignKey(
                name: "FK_Bills_AspNetUsers_CreatedById",
                table: "Bills");

            migrationBuilder.DropIndex(
                name: "IX_Bills_ConsultingDoctorId",
                table: "Bills");

            migrationBuilder.DropColumn(
                name: "ConsultingDoctorId",
                table: "Bills");

            migrationBuilder.AddForeignKey(
                name: "FK_Bills_AspNetUsers_CreatedById",
                table: "Bills",
                column: "CreatedById",
                principalTable: "AspNetUsers",
                principalColumn: "Id",
                onDelete: ReferentialAction.SetNull);
        }
    }
}
