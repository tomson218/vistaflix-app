// @vitest-environment jsdom
import { waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { useConfirmPaymentQuery } from '@/features/orders/api/queries/useConfirmPaymentQuery';
import { OrderStatus, type OrderPayment } from '@/features/orders/types/Order';
import { screening } from '@/test/fixtures';
import { apiUrl, server, setupMockApi } from '@/test/mockApi';
import { renderQueryHook } from '@/test/renderQueryHook';

setupMockApi();

const ORDER_ID = 12;
// One poll takes 2 seconds, so the test waits a little longer than that.
const POLL_WAIT = { timeout: 5_000 };

const payment = (status: OrderPayment['status']): OrderPayment => ({
	orderId: ORDER_ID,
	status,
	movieScreeningId: screening.id,
	seats: ['D6'],
});

describe('useConfirmPaymentQuery', () => {
	it('keeps asking while the payment is pending, until Stripe confirms it', async () => {
		const answers = [payment(OrderStatus.PENDING), payment(OrderStatus.PAID)];
		server.use(
			http.post(apiUrl(`/api/v1/orders/${ORDER_ID}/payment/confirm`), () =>
				HttpResponse.json(answers.shift() ?? null),
			),
		);

		const { result } = renderQueryHook(() => useConfirmPaymentQuery(ORDER_ID));

		const expected = OrderStatus.PAID;
		await waitFor(() => expect(result.current.data?.status).toBe(expected), POLL_WAIT);
	});
});
