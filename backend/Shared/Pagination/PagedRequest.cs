using System.ComponentModel;

namespace backend.Shared.Pagination
{
    /// <summary>Query parameters shared by every paged list: <c>?page=2&amp;pageSize=20</c>.</summary>
    public record PagedRequest
    {
        public const int DefaultPageSize = 12;
        public const int MaxPageSize = 100;

        /// <summary>1-based page number.</summary>
        [DefaultValue(1)]
        public int Page { get; init; } = 1;

        /// <summary>Items per page, from 1 to 100.</summary>
        [DefaultValue(DefaultPageSize)]
        public int PageSize { get; init; } = DefaultPageSize;
    }
}
