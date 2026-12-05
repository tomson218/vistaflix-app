// Payment calls wait on Stripe, which can take longer than the default request timeout.
export const PAYMENT_REQUEST_TIMEOUT_MS = 20_000;
