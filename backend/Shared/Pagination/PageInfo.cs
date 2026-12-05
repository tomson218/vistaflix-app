namespace backend.Shared.Pagination
{
    /// <summary>Where a page sits in the whole list, so a client can draw page links.</summary>
    public record PageInfo(int Page, int PageSize, int TotalCount, int TotalPages)
    {
        public static PageInfo Create(PagedRequest request, int totalCount)
        {
            var totalPages = (int)Math.Ceiling(totalCount / (double)request.PageSize);
            return new PageInfo(request.Page, request.PageSize, totalCount, totalPages);
        }
    }
}
