using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace backend.Migrations
{
    /// <inheritdoc />
    public partial class MovieScoresAsDoubleWithChecks : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AlterColumn<double>(
                name: "VoteAverage",
                table: "Movies",
                type: "double precision",
                nullable: false,
                oldClrType: typeof(int),
                oldType: "integer");

            migrationBuilder.AlterColumn<double>(
                name: "Popularity",
                table: "Movies",
                type: "double precision",
                nullable: false,
                oldClrType: typeof(int),
                oldType: "integer");

            migrationBuilder.AddCheckConstraint(
                name: "CK_Movies_Popularity",
                table: "Movies",
                sql: "\"Popularity\" >= 0");

            migrationBuilder.AddCheckConstraint(
                name: "CK_Movies_VoteAverage",
                table: "Movies",
                sql: "\"VoteAverage\" BETWEEN 0 AND 10");

            migrationBuilder.AddCheckConstraint(
                name: "CK_Movies_VoteCount",
                table: "Movies",
                sql: "\"VoteCount\" >= 0");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropCheckConstraint(
                name: "CK_Movies_Popularity",
                table: "Movies");

            migrationBuilder.DropCheckConstraint(
                name: "CK_Movies_VoteAverage",
                table: "Movies");

            migrationBuilder.DropCheckConstraint(
                name: "CK_Movies_VoteCount",
                table: "Movies");

            migrationBuilder.AlterColumn<int>(
                name: "VoteAverage",
                table: "Movies",
                type: "integer",
                nullable: false,
                oldClrType: typeof(double),
                oldType: "double precision");

            migrationBuilder.AlterColumn<int>(
                name: "Popularity",
                table: "Movies",
                type: "integer",
                nullable: false,
                oldClrType: typeof(double),
                oldType: "double precision");
        }
    }
}
