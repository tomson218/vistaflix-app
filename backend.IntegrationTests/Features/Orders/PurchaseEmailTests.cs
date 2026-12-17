using System.Net.Http.Json;
using backend.Domain.Orders;
using backend.Domain.Users;
using backend.Features.Orders;
using backend.IntegrationTests.TestSupport;
using backend.Services.Email;
using backend.Services.Tickets;
using Microsoft.EntityFrameworkCore;
using Stripe;
using Order = backend.Domain.Orders.Order;

namespace backend.IntegrationTests.Features.Orders
{
    /// <summary>The e-mail with the tickets, sent once Stripe reports an order paid.</summary>
    [Collection(ApiCollection.Name)]
    public class PurchaseEmailTests(ApiFactory api) : IntegrationTest(api)
    {
        private readonly User customer = TestData.User("john@example.com");

        /// <summary>A pending order for seats D6 and D7, paid through an open session of the fake Stripe.</summary>
        private async Task<(Order Order, HttpClient Client)> ArrangePendingOrderAsync()
        {
            var order = TestData.Order(customer, TestData.Screening(TestData.Movie()), OrderStatus.Pending,
                DateTime.UtcNow.AddMinutes(10), "D6", "D7");
            order.StripeCheckoutSessionId = Api.Stripe.AddSession();
            await Api.SeedAsync(order);
            var client = await Api.CreateClientForAsync(customer, Api.WithStripe);

            return (order, client);
        }

        private static Task<HttpResponseMessage> ConfirmAsync(HttpClient client, Order order) =>
            client.PostAsync(Routes.ConfirmPayment(order.Id), content: null);

        private static Task<HttpResponseMessage> PostWebhookAsync(HttpClient client, SignedWebhook webhook)
        {
            var request = new HttpRequestMessage(HttpMethod.Post, Routes.StripeWebhook)
            {
                Content = new StringContent(webhook.Payload, System.Text.Encoding.UTF8, "application/json"),
            };
            request.Headers.Add("Stripe-Signature", webhook.Signature);

            return client.SendAsync(request);
        }

        [Fact]
        public async Task PayingAnOrder_EmailsTheCustomer()
        {
            var (order, client) = await ArrangePendingOrderAsync();
            Api.Stripe.Pay(order.StripeCheckoutSessionId!);

            await ConfirmAsync(client, order);

            List<string> expected = [customer.Email];
            Assert.Equal(expected, Api.Mailbox.Sent.Select(message => message.To));
        }

        [Fact]
        public async Task TheEmail_ListsTheSeatsOfTheOrder()
        {
            var (order, client) = await ArrangePendingOrderAsync();
            Api.Stripe.Pay(order.StripeCheckoutSessionId!);

            await ConfirmAsync(client, order);

            var result = Api.Mailbox.Sent.Single().TextBody;
            Assert.Contains("Seats D6, D7", result);
        }

        [Fact]
        public async Task TheEmail_NamesTheFilm()
        {
            var (order, client) = await ArrangePendingOrderAsync();
            Api.Stripe.Pay(order.StripeCheckoutSessionId!);

            await ConfirmAsync(client, order);

            var result = Api.Mailbox.Sent.Single().Subject;
            var expected = PurchaseConfirmationEmail.Subject(order.Tickets[0].MovieScreening);
            Assert.Equal(expected, result);
        }

        [Fact]
        public async Task TheEmail_CarriesTheTicketsPdf()
        {
            var (order, client) = await ArrangePendingOrderAsync();
            Api.Stripe.Pay(order.StripeCheckoutSessionId!);

            await ConfirmAsync(client, order);

            var result = Api.Mailbox.Sent.Single().Attachments.Single();
            Assert.Equal((TicketPdf.FileName(order.Id), TicketPdf.ContentType), (result.FileName, result.ContentType));
        }

        [Fact]
        public async Task PayingAnOrder_StoresTheEmailedPdf()
        {
            var (order, client) = await ArrangePendingOrderAsync();
            Api.Stripe.Pay(order.StripeCheckoutSessionId!);

            await ConfirmAsync(client, order);

            await using var db = Api.CreateDbContext();
            var result = await db.TicketDocuments.SingleAsync(d => d.OrderId == order.Id);
            var expected = Api.Mailbox.Sent.Single().Attachments.Single().Content;
            Assert.Equal(expected, result.Content);
        }

        [Fact]
        public async Task AnUnpaidOrder_SendsNoEmail()
        {
            var (order, client) = await ArrangePendingOrderAsync();

            await ConfirmAsync(client, order);

            Assert.Empty(Api.Mailbox.Sent);
        }

        [Fact]
        public async Task ConfirmingAgain_SendsNoSecondEmail()
        {
            var (order, client) = await ArrangePendingOrderAsync();
            Api.Stripe.Pay(order.StripeCheckoutSessionId!);
            await ConfirmAsync(client, order);

            await ConfirmAsync(client, order);

            Assert.Single(Api.Mailbox.Sent);
        }

        [Fact]
        public async Task TheWebhookAndTheReturnFromStripeAtOnce_SendOneEmail()
        {
            var (order, client) = await ArrangePendingOrderAsync();
            Api.Stripe.Pay(order.StripeCheckoutSessionId!);
            var webhook = Api.Stripe.Webhook(EventTypes.CheckoutSessionCompleted, order.StripeCheckoutSessionId!);
            // Both requests find the order still pending before either marks it paid.
            Api.Stripe.HoldSessionReadsUntil(2);

            await Task.WhenAll(PostWebhookAsync(client, webhook), ConfirmAsync(client, order));

            Assert.Single(Api.Mailbox.Sent);
        }

        [Fact]
        public async Task AFailingMailServer_StillConfirmsThePayment()
        {
            var (order, client) = await ArrangePendingOrderAsync();
            Api.Stripe.Pay(order.StripeCheckoutSessionId!);
            Api.Mailbox.Fails = true;

            var response = await ConfirmAsync(client, order);
            var result = await response.Content.ReadFromJsonAsync<OrderPaymentResponse>(ApiFactory.Json);

            var expected = OrderStatus.Paid;
            Assert.Equal(expected, result!.Status);
        }
    }
}
