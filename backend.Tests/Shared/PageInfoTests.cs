using backend.Shared.Pagination;

namespace backend.Tests.Shared
{
    public class PageInfoTests
    {
        [Theory]
        [InlineData(0, 10, 0)]   // empty list
        [InlineData(1, 10, 1)]
        [InlineData(10, 10, 1)]  // exactly one full page
        [InlineData(11, 10, 2)]  // one item left over
        [InlineData(20, 10, 2)]
        [InlineData(5, 2, 3)]
        [InlineData(2, 1, 2)]
        public void Create_CountsFullPagesPlusOneForTheRest(int totalCount, int pageSize, int expected)
        {
            var request = new PagedRequest { Page = 1, PageSize = pageSize };

            var result = PageInfo.Create(request, totalCount);

            Assert.Equal(expected, result.TotalPages);
        }

        [Fact]
        public void Create_CopiesThePageAndTheTotal()
        {
            var request = new PagedRequest { Page = 3, PageSize = 12 };

            var result = PageInfo.Create(request, totalCount: 40);

            var expected = new PageInfo(Page: 3, PageSize: 12, TotalCount: 40, TotalPages: 4);
            Assert.Equal(expected, result);
        }
    }
}
