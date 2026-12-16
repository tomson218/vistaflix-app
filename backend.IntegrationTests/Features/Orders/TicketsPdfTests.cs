using System.Net;
using backend.Domain.Orders;
using backend.Domain.TicketDocuments;
using backend.Domain.Users;
using backend.IntegrationTests.TestSupport;
using backend.Services.Tickets;
using Microsoft.EntityFrameworkCore;
using Order = backend.Domain.Orders.Order;

namespace backend.IntegrationTests.Features.Orders
{
    /// <summary>Downloading the tickets PDF of an order, the file the confirmation e-mail carried.</summary>
    [Collection(ApiCollection.Name)]
    public class TicketsPdfTests(ApiFactory api) : IntegrationTest(api)
    {
        private readonly User customer = TestData.User("john@example.com");

        private Order PaidOrder() => TestData.PaidOrder(customer, TestData.Screening(TestData.Movie()), "D6", "D7");

        [Fact]
        public async Task Download_ReturnsTheStoredPdf()
        {
            var order = PaidOrder();
            byte[] expected = [37, 80, 68, 70];
            var stored = new TicketDocument
            {
                Order = order,
                FileName = TicketPdf.FileName(1),
                ContentType = TicketPdf.ContentType,
                Content = expected,
                CreatedAt = DateTime.UtcNow,
            };
            await Api.SeedAsync(stored);
            var client = await Api.CreateClientForAsync(customer);

            var result = await client.GetByteArrayAsync(Routes.TicketsPdf(order.Id));

            Assert.Equal(expected, result);
        }

        [Fact]
        public async Task Download_SendsAPdfFile()
        {
            var order = PaidOrder();
            await Api.SeedAsync(order);
            var client = await Api.CreateClientForAsync(customer);

            var response = await client.GetAsync(Routes.TicketsPdf(order.Id));

            var result = (response.Content.Headers.ContentType?.MediaType, response.Content.Headers.ContentDisposition?.FileName);
            var expected = (TicketPdf.ContentType, TicketPdf.FileName(order.Id));
            Assert.Equal(expected, result);
        }

        [Fact]
        public async Task Download_OfAnOrderWithoutAPdfYet_StoresTheOneItSends()
        {
            var order = PaidOrder();
            await Api.SeedAsync(order);
            var client = await Api.CreateClientForAsync(customer);

            var expected = await client.GetByteArrayAsync(Routes.TicketsPdf(order.Id));

            await using var db = Api.CreateDbContext();
            var result = await db.TicketDocuments.SingleAsync(d => d.OrderId == order.Id);
            Assert.Equal(expected, result.Content);
        }

        [Fact]
        public async Task Download_IsForbiddenForAnotherUsersOrder()
        {
            var order = PaidOrder();
            var otherCustomer = TestData.User("jane@example.com");
            await Api.SeedAsync(order, otherCustomer);
            var client = await Api.CreateClientForAsync(otherCustomer);

            var result = await client.GetAsync(Routes.TicketsPdf(order.Id));

            var expected = HttpStatusCode.Forbidden;
            Assert.Equal(expected, result.StatusCode);
        }

        [Fact]
        public async Task Download_NeedsLogin()
        {
            var order = PaidOrder();
            await Api.SeedAsync(order);
            var client = await Api.CreateAnonymousClientAsync();

            var result = await client.GetAsync(Routes.TicketsPdf(order.Id));

            var expected = HttpStatusCode.Unauthorized;
            Assert.Equal(expected, result.StatusCode);
        }

        [Fact]
        public async Task Download_OfAnUnpaidOrder_IsNotFound()
        {
            var order = TestData.Order(customer, TestData.Screening(TestData.Movie()), OrderStatus.Pending, DateTime.UtcNow.AddMinutes(10), "D6");
            await Api.SeedAsync(order);
            var client = await Api.CreateClientForAsync(customer);

            var result = await client.GetAsync(Routes.TicketsPdf(order.Id));

            var expected = HttpStatusCode.NotFound;
            Assert.Equal(expected, result.StatusCode);
        }

        [Fact]
        public async Task Download_OfAMissingOrder_IsNotFound()
        {
            await Api.SeedAsync(customer);
            var client = await Api.CreateClientForAsync(customer);

            var result = await client.GetAsync(Routes.TicketsPdf(999));

            var expected = HttpStatusCode.NotFound;
            Assert.Equal(expected, result.StatusCode);
        }
    }
}
