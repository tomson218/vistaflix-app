using System.Net;
using System.Net.Http.Json;
using backend.Domain.MovieScreenings;
using backend.Domain.Orders;
using backend.Domain.Users;
using backend.Features.Orders;
using backend.Features.Orders.CreateCheckout;
using backend.IntegrationTests.TestSupport;
using Microsoft.EntityFrameworkCore;
using Stripe;
using Order = backend.Domain.Orders.Order;

namespace backend.IntegrationTests.Features.Orders
{
    /// <summary>Checkout, confirming and cancelling a payment, with <see cref="FakeStripe"/> in place of Stripe.</summary>
    [Collection(ApiCollection.Name)]
    public class PaymentTests(ApiFactory api) : IntegrationTest(api)
    {
        private readonly User customer = TestData.User("john@example.com");

        /// <summary>A screening to book, optionally with seats another customer holds until <paramref name="otherHoldExpiresAt"/>.</summary>
        private async Task<(MovieScreening Screening, HttpClient Client)> ArrangeScreeningAsync(DateTime? otherHoldExpiresAt = null, params string[] otherSeats)
        {
            var screening = TestData.Screening(TestData.Movie());
            var otherOrder = TestData.Order(TestData.User("jane@example.com"), screening, OrderStatus.Pending, otherHoldExpiresAt, otherSeats);
            await Api.SeedAsync(customer, screening, otherOrder);
            var client = await Api.CreateClientForAsync(customer, Api.WithStripe);

            return (screening, client);
        }

        /// <summary>A pending order still holding its seats, paid through an open session of the fake Stripe.</summary>
        private async Task<(Order Order, HttpClient Client)> ArrangePendingOrderAsync(DateTime expiresAt, params string[] seats)
        {
            var order = TestData.Order(customer, TestData.Screening(TestData.Movie()), OrderStatus.Pending, expiresAt, seats);
            order.StripeCheckoutSessionId = Api.Stripe.AddSession();
            await Api.SeedAsync(order);
            var client = await Api.CreateClientForAsync(customer, Api.WithStripe);

            return (order, client);
        }

        private async Task<Order> ReloadAsync(Order order)
        {
            await using var db = Api.CreateDbContext();

            return await db.Orders.Include(o => o.Tickets).SingleAsync(o => o.Id == order.Id);
        }

        private static DateTime InTenMinutes() => DateTime.UtcNow.AddMinutes(10);

        private static DateTime AMinuteAgo() => DateTime.UtcNow.AddMinutes(-1);

        [Fact]
        public async Task CreateCheckout_SendsTheCustomerToStripe()
        {
            var (screening, client) = await ArrangeScreeningAsync();

            var response = await client.PostAsJsonAsync(Routes.Checkout, new CreateCheckoutRequest(screening.Id, ["D6", "D7"]), ApiFactory.Json);
            var result = await response.Content.ReadFromJsonAsync<CreateCheckoutResponse>(ApiFactory.Json);

            var expected = FakeStripe.CheckoutUrl;
            Assert.Equal(expected, result!.CheckoutUrl);
        }

        [Fact]
        public async Task CreateCheckout_HoldsTheSeatsInAPendingOrder()
        {
            var (screening, client) = await ArrangeScreeningAsync();
            var response = await client.PostAsJsonAsync(Routes.Checkout, new CreateCheckoutRequest(screening.Id, ["D6", "D7"]), ApiFactory.Json);
            var created = await response.Content.ReadFromJsonAsync<CreateCheckoutResponse>(ApiFactory.Json);

            await using var db = Api.CreateDbContext();
            var result = await db.Orders.Include(o => o.Tickets).SingleAsync(o => o.Id == created!.OrderId);

            var expected = new { Status = OrderStatus.Pending, TotalAmount = 2 * TestData.TicketPrice, Seats = 2 };
            Assert.Equal(expected, new { result.Status, result.TotalAmount, Seats = result.Tickets.Count });
        }

        [Fact]
        public async Task CreateCheckout_RemembersTheStripeSession()
        {
            var (screening, client) = await ArrangeScreeningAsync();
            var response = await client.PostAsJsonAsync(Routes.Checkout, new CreateCheckoutRequest(screening.Id, ["D6"]), ApiFactory.Json);
            var created = await response.Content.ReadFromJsonAsync<CreateCheckoutResponse>(ApiFactory.Json);

            await using var db = Api.CreateDbContext();
            var result = await db.Orders.Where(o => o.Id == created!.OrderId).Select(o => o.StripeCheckoutSessionId).SingleAsync();

            var expected = Api.Stripe.Sessions.Single().Id;
            Assert.Equal(expected, result);
        }

        [Fact]
        public async Task CreateCheckout_RefusesSeatsHeldByAnotherOrder()
        {
            var (screening, client) = await ArrangeScreeningAsync(InTenMinutes(), "D6");

            var result = await client.PostAsJsonAsync(Routes.Checkout, new CreateCheckoutRequest(screening.Id, ["D6"]), ApiFactory.Json);

            var expected = HttpStatusCode.Conflict;
            Assert.Equal(expected, result.StatusCode);
        }

        [Fact]
        public async Task CreateCheckout_FreesSeatsWhoseHoldRanOut()
        {
            var (screening, client) = await ArrangeScreeningAsync(AMinuteAgo(), "D6");

            var result = await client.PostAsJsonAsync(Routes.Checkout, new CreateCheckoutRequest(screening.Id, ["D6"]), ApiFactory.Json);

            var expected = HttpStatusCode.OK;
            Assert.Equal(expected, result.StatusCode);
        }

        [Fact]
        public async Task CreateCheckout_RefusesAScreeningThatHasStarted()
        {
            var screening = TestData.Screening(TestData.Movie());
            screening.ScreeningDateTime = AMinuteAgo();
            await Api.SeedAsync(customer, screening);
            var client = await Api.CreateClientForAsync(customer, Api.WithStripe);

            var result = await client.PostAsJsonAsync(Routes.Checkout, new CreateCheckoutRequest(screening.Id, ["D6"]), ApiFactory.Json);

            var expected = HttpStatusCode.BadRequest;
            Assert.Equal(expected, result.StatusCode);
        }

        [Fact]
        public async Task CreateCheckout_ForAnUnknownScreening_IsNotFound()
        {
            await Api.SeedAsync(customer);
            var client = await Api.CreateClientForAsync(customer, Api.WithStripe);

            var result = await client.PostAsJsonAsync(Routes.Checkout, new CreateCheckoutRequest(999, ["D6"]), ApiFactory.Json);

            var expected = HttpStatusCode.NotFound;
            Assert.Equal(expected, result.StatusCode);
        }

        [Fact]
        public async Task CreateCheckout_WhenStripeFails_ReleasesTheSeats()
        {
            var (screening, client) = await ArrangeScreeningAsync();
            Api.Stripe.RefusesNewSessions = true;
            await client.PostAsJsonAsync(Routes.Checkout, new CreateCheckoutRequest(screening.Id, ["D6"]), ApiFactory.Json);

            await using var db = Api.CreateDbContext();
            var result = await db.Tickets.CountAsync();

            var expected = 0;
            Assert.Equal(expected, result);
        }

        [Fact]
        public async Task CreateCheckout_WhenStripeFails_IsABadGateway()
        {
            var (screening, client) = await ArrangeScreeningAsync();
            Api.Stripe.RefusesNewSessions = true;

            var result = await client.PostAsJsonAsync(Routes.Checkout, new CreateCheckoutRequest(screening.Id, ["D6"]), ApiFactory.Json);

            var expected = HttpStatusCode.BadGateway;
            Assert.Equal(expected, result.StatusCode);
        }

        [Fact]
        public async Task ConfirmPayment_MarksAPaidOrderPaid()
        {
            var (order, client) = await ArrangePendingOrderAsync(InTenMinutes(), "D6");
            Api.Stripe.Pay(order.StripeCheckoutSessionId!);

            var response = await client.PostAsync(Routes.ConfirmPayment(order.Id), content: null);
            var result = await response.Content.ReadFromJsonAsync<OrderPaymentResponse>(ApiFactory.Json);

            var expected = OrderStatus.Paid;
            Assert.Equal(expected, result!.Status);
        }

        [Fact]
        public async Task ConfirmPayment_KeepsTheOrderPendingWhilePaymentIsInProgress()
        {
            var (order, client) = await ArrangePendingOrderAsync(InTenMinutes(), "D6");

            var response = await client.PostAsync(Routes.ConfirmPayment(order.Id), content: null);
            var result = await response.Content.ReadFromJsonAsync<OrderPaymentResponse>(ApiFactory.Json);

            var expected = OrderStatus.Pending;
            Assert.Equal(expected, result!.Status);
        }

        [Fact]
        public async Task ConfirmPayment_AfterTheHoldRanOut_ClosesTheSessionAndReleasesTheSeats()
        {
            var (order, client) = await ArrangePendingOrderAsync(AMinuteAgo(), "D6");

            await client.PostAsync(Routes.ConfirmPayment(order.Id), content: null);

            var result = Api.Stripe.Session(order.StripeCheckoutSessionId!).Status;
            var expected = FakeStripe.ExpiredStatus;
            Assert.Equal(expected, result);
            Assert.Empty((await ReloadAsync(order)).Tickets);
        }

        [Fact]
        public async Task ConfirmPayment_ForAnUnknownOrder_IsNotFound()
        {
            await Api.SeedAsync(customer);
            var client = await Api.CreateClientForAsync(customer, Api.WithStripe);

            var result = await client.PostAsync(Routes.ConfirmPayment(999), content: null);

            var expected = HttpStatusCode.NotFound;
            Assert.Equal(expected, result.StatusCode);
        }

        [Fact]
        public async Task ConfirmPayment_IsForbiddenForAnotherUsersOrder()
        {
            var (order, _) = await ArrangePendingOrderAsync(InTenMinutes(), "D6");
            var otherCustomer = TestData.User("jane@example.com");
            await Api.SeedAsync(otherCustomer);
            var client = await Api.CreateClientForAsync(otherCustomer, Api.WithStripe);

            var result = await client.PostAsync(Routes.ConfirmPayment(order.Id), content: null);

            var expected = HttpStatusCode.Forbidden;
            Assert.Equal(expected, result.StatusCode);
        }

        [Fact]
        public async Task CancelPayment_ReleasesTheSeatsAndReturnsThem()
        {
            var (order, client) = await ArrangePendingOrderAsync(InTenMinutes(), "D6");

            var response = await client.PostAsync(Routes.CancelPayment(order.Id), content: null);
            var result = await response.Content.ReadFromJsonAsync<OrderPaymentResponse>(ApiFactory.Json);

            var expected = new { Status = OrderStatus.Expired, Seats = new List<string> { "D6" } };
            Assert.Equal(expected.Status, result!.Status);
            Assert.Equal(expected.Seats, result.Seats);
        }

        [Fact]
        public async Task CancelPayment_KeepsAnOrderPaidAtTheLastMoment()
        {
            var (order, client) = await ArrangePendingOrderAsync(InTenMinutes(), "D6");
            Api.Stripe.Pay(order.StripeCheckoutSessionId!);
            Api.Stripe.RefusesToExpire = true;

            await client.PostAsync(Routes.CancelPayment(order.Id), content: null);

            var result = (await ReloadAsync(order)).Status;
            var expected = OrderStatus.Paid;
            Assert.Equal(expected, result);
        }

        [Fact]
        public async Task CancelPayment_ForAnUnknownOrder_IsNotFound()
        {
            await Api.SeedAsync(customer);
            var client = await Api.CreateClientForAsync(customer, Api.WithStripe);

            var result = await client.PostAsync(Routes.CancelPayment(999), content: null);

            var expected = HttpStatusCode.NotFound;
            Assert.Equal(expected, result.StatusCode);
        }

        [Fact]
        public async Task CancelPayment_IsForbiddenForAnotherUsersOrder()
        {
            var (order, _) = await ArrangePendingOrderAsync(InTenMinutes(), "D6");
            var otherCustomer = TestData.User("jane@example.com");
            await Api.SeedAsync(otherCustomer);
            var client = await Api.CreateClientForAsync(otherCustomer, Api.WithStripe);

            var result = await client.PostAsync(Routes.CancelPayment(order.Id), content: null);

            var expected = HttpStatusCode.Forbidden;
            Assert.Equal(expected, result.StatusCode);
        }

        [Fact]
        public async Task StripeWebhook_CompletedSession_MarksTheOrderPaid()
        {
            var (order, client) = await ArrangePendingOrderAsync(InTenMinutes(), "D6");
            Api.Stripe.Pay(order.StripeCheckoutSessionId!);

            await PostWebhookAsync(client, Api.Stripe.Webhook(EventTypes.CheckoutSessionCompleted, order.StripeCheckoutSessionId!));

            var result = (await ReloadAsync(order)).Status;
            var expected = OrderStatus.Paid;
            Assert.Equal(expected, result);
        }

        [Fact]
        public async Task StripeWebhook_FailedPayment_ReleasesTheSeats()
        {
            var (order, client) = await ArrangePendingOrderAsync(InTenMinutes(), "D6");

            await PostWebhookAsync(client, Api.Stripe.Webhook(EventTypes.CheckoutSessionAsyncPaymentFailed, order.StripeCheckoutSessionId!));

            var result = (await ReloadAsync(order)).Status;
            var expected = OrderStatus.Expired;
            Assert.Equal(expected, result);
        }

        [Fact]
        public async Task StripeWebhook_ForAnUnknownSession_IsAcknowledged()
        {
            await Api.SeedAsync(customer);
            var client = await Api.CreateAnonymousClientAsync(Api.WithStripe);
            var sessionId = Api.Stripe.AddSession();

            var result = await PostWebhookAsync(client, Api.Stripe.Webhook(EventTypes.CheckoutSessionCompleted, sessionId));

            var expected = HttpStatusCode.OK;
            Assert.Equal(expected, result.StatusCode);
        }

        [Fact]
        public async Task StripeWebhook_WithAWrongSignature_IsRejected()
        {
            var (order, client) = await ArrangePendingOrderAsync(InTenMinutes(), "D6");
            var forged = Api.Stripe.Webhook(EventTypes.CheckoutSessionCompleted, order.StripeCheckoutSessionId!, secret: "whsec_forged");

            var result = await PostWebhookAsync(client, forged);

            var expected = HttpStatusCode.BadRequest;
            Assert.Equal(expected, result.StatusCode);
        }

        [Fact]
        public async Task StripeWebhook_WithoutASigningSecret_IsUnavailable()
        {
            var client = await Api.CreateAnonymousClientAsync();
            var sessionId = Api.Stripe.AddSession();

            var result = await PostWebhookAsync(client, Api.Stripe.Webhook(EventTypes.CheckoutSessionCompleted, sessionId));

            var expected = HttpStatusCode.ServiceUnavailable;
            Assert.Equal(expected, result.StatusCode);
        }

        private static Task<HttpResponseMessage> PostWebhookAsync(HttpClient client, SignedWebhook webhook)
        {
            var request = new HttpRequestMessage(HttpMethod.Post, Routes.StripeWebhook)
            {
                Content = new StringContent(webhook.Payload, System.Text.Encoding.UTF8, "application/json"),
            };
            request.Headers.Add("Stripe-Signature", webhook.Signature);

            return client.SendAsync(request);
        }
    }
}
