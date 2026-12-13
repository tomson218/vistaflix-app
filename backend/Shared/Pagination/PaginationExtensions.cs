using Microsoft.EntityFrameworkCore;

namespace backend.Shared.Pagination
{
    public static class PaginationExtensions
    {
        /// <summary>
        /// Counts the whole query and loads one page of it. The query must already be ordered,
        /// otherwise the database may return rows in a different order for each page.
        /// </summary>
        public static async Task<(List<T> Items, PageInfo PageInfo)> ToPageAsync<T>(
            this IQueryable<T> query, PagedRequest request, CancellationToken ct)
        {
            var totalCount = await query.CountAsync(ct);
            var itemsToSkip = (request.Page - 1) * request.PageSize;

            var items = await query
                .Skip(itemsToSkip)
                .Take(request.PageSize)
                .ToListAsync(ct);

            return (items, PageInfo.Create(request, totalCount));
        }
    }
}
