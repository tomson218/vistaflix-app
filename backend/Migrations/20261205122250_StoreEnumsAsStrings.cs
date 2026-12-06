using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace backend.Migrations
{
    /// <inheritdoc />
    public partial class StoreEnumsAsStrings : Migration
    {
        // Genre names in enum order: the stored number N maps to GenreNames[N].
        private const string GenreNames = "ARRAY['COMEDY','ACTION','DRAMA','HORROR','SCI_FI','ROMANCE','THRILLER','ANIMATION']";

        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            // Convert stored genre numbers to their names, keeping the order of each array.
            migrationBuilder.Sql($$"""
                ALTER TABLE "Movies" ADD COLUMN "GenresNames" text[] NOT NULL DEFAULT '{}';
                UPDATE "Movies" SET "GenresNames" = ARRAY(
                    SELECT ({{GenreNames}})[g.value + 1]
                    FROM unnest("Genres") WITH ORDINALITY AS g(value, position)
                    ORDER BY g.position);
                ALTER TABLE "Movies" DROP COLUMN "Genres";
                ALTER TABLE "Movies" RENAME COLUMN "GenresNames" TO "Genres";
                ALTER TABLE "Movies" ALTER COLUMN "Genres" DROP DEFAULT;
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            // Convert genre names back to their numbers.
            migrationBuilder.Sql($$"""
                ALTER TABLE "Movies" ADD COLUMN "GenresNumbers" integer[] NOT NULL DEFAULT '{}';
                UPDATE "Movies" SET "GenresNumbers" = ARRAY(
                    SELECT array_position({{GenreNames}}, g.value) - 1
                    FROM unnest("Genres") WITH ORDINALITY AS g(value, position)
                    ORDER BY g.position);
                ALTER TABLE "Movies" DROP COLUMN "Genres";
                ALTER TABLE "Movies" RENAME COLUMN "GenresNumbers" TO "Genres";
                ALTER TABLE "Movies" ALTER COLUMN "Genres" DROP DEFAULT;
                """);
        }
    }
}
