using backend.Shared.Pagination;

namespace backend.Features.MovieScreenings.GetAllMovieScreenings
{
    public record GetAllMovieScreeningsRequest : PagedRequest
    {
        /// <summary>Only screenings that start at or after this moment (UTC).</summary>
        public DateTime? From { get; init; }

        /// <summary>Only screenings that start before this moment (UTC).</summary>
        public DateTime? To { get; init; }
    }
}
