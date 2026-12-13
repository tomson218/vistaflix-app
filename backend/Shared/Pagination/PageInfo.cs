namespace backend.Shared.Pagination
{
    /// <summary>Where a page sits in the whole list, so a client can draw page links.</summary>
    public record PageInfo(int Page, int PageSize, int TotalCount, int TotalPages)
    {
        public static PageInfo Create(PagedRequest request, int totalCount)
        {
            // Full pages, plus one more for the items left over.
            var fullPages = totalCount / request.PageSize;
            var hasPartialPage = totalCount % request.PageSize > 0;
            var totalPages = hasPartialPage ? fullPages + 1 : fullPages;
            return new PageInfo(request.Page, request.PageSize, totalCount, totalPages);
        }
    }
}
