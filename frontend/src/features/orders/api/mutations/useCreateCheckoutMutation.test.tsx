// @vitest-environment jsdom
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { useCreateCheckoutMutation } from '@/features/orders/api/mutations/useCreateCheckoutMutation';
import type { Checkout, CheckoutRequest } from '@/features/orders/types/Order';
import { screening } from '@/test/fixtures';
import { apiUrl, hasCsrfToken, server, setupMockApi } from '@/test/mockApi';
import { renderQueryHook } from '@/test/renderQueryHook';

setupMockApi();

const HTTP_FORBIDDEN = 403;

const request: CheckoutRequest = { movieScreeningId: screening.id, seats: ['D6', 'D7'] };
const checkout: Checkout = {
	orderId: 12,
	checkoutUrl: 'https://checkout.stripe.test/session',
	expiresAt: '2026-12-10T19:00:00Z',
};

describe('useCreateCheckoutMutation', () => {
	it('sends the seats with the CSRF token and returns the payment page', async () => {
		let sentBody: unknown;
		server.use(
			http.post(apiUrl('/api/v1/orders/checkout'), async ({ request: httpRequest }) => {
				if (!hasCsrfToken(httpRequest)) {
					return new HttpResponse(null, { status: HTTP_FORBIDDEN });
				}

				sentBody = await httpRequest.json();
				return HttpResponse.json(checkout);
			}),
		);
		const { result } = renderQueryHook(() => useCreateCheckoutMutation());

		const response = await result.current.mutateAsync(request);

		const expected = { sentBody: request, response: checkout };
		expect({ sentBody, response }).toEqual(expected);
	});
});
