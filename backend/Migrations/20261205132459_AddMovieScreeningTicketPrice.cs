using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace backend.Migrations
{
    /// <inheritdoc />
    public partial class AddMovieScreeningTicketPrice : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            // Existing screenings get a starting price of 25,00 zł (2500 grosze) instead of 0.
            migrationBuilder.AddColumn<int>(
                name: "TicketPrice",
                table: "MovieScreenings",
                type: "integer",
                nullable: false,
                defaultValue: 2500);

            // The default only fills existing rows; new screenings must set their price explicitly.
            migrationBuilder.Sql("ALTER TABLE \"MovieScreenings\" ALTER COLUMN \"TicketPrice\" DROP DEFAULT;");

            migrationBuilder.AddCheckConstraint(
                name: "CK_MovieScreenings_TicketPrice",
                table: "MovieScreenings",
                sql: "\"TicketPrice\" >= 0");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropCheckConstraint(
                name: "CK_MovieScreenings_TicketPrice",
                table: "MovieScreenings");

            migrationBuilder.DropColumn(
                name: "TicketPrice",
                table: "MovieScreenings");
        }
    }
}
