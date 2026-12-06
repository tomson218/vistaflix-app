namespace backend.Services.Payments
{
    /// <summary>Every minute, releases the seats of pending orders that weren't paid within the seat hold.</summary>
    public class PendingOrderExpiryService(IServiceScopeFactory scopeFactory, ILogger<PendingOrderExpiryService> logger)
        : BackgroundService
    {
        private static readonly TimeSpan CheckInterval = TimeSpan.FromMinutes(1);

        protected override async Task ExecuteAsync(CancellationToken stoppingToken)
        {
            using var timer = new PeriodicTimer(CheckInterval);

            do
            {
                await ExpireStaleOrdersAsync(stoppingToken);
            }
            while (await timer.WaitForNextTickAsync(stoppingToken));
        }

        private async Task ExpireStaleOrdersAsync(CancellationToken ct)
        {
            try
            {
                using var scope = scopeFactory.CreateScope();
                var payments = scope.ServiceProvider.GetRequiredService<OrderPaymentService>();
                var staleOrders = await payments.FindStalePendingOrdersAsync(movieScreeningId: null, ct);

                foreach (var order in staleOrders)
                    await payments.ReconcileAsync(order, releaseIfUnpaid: true, ct);
            }
            catch (Exception exception) when (exception is not OperationCanceledException)
            {
                // Try again on the next tick (e.g. the database or Stripe was briefly unreachable).
                logger.LogError(exception, "Expiring pending orders failed.");
            }
        }
    }
}
