// @vitest-environment jsdom
import { screen, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { SEATS_SEARCH_PARAM, toSeatsParam } from '@/features/booking/seatLayout';
import {
	CONFIRMING_PAYMENT_TITLE,
	HOLD_RAN_OUT_TITLE,
	PAYMENT_CANCELLED_TITLE,
	PAYMENT_RECEIVED_TITLE,
	TRY_AGAIN_LABEL,
	VIEW_YOUR_TICKETS_LABEL,
} from '@/features/orders/constants/orderText';
import { OrderStatus, type OrderPayment } from '@/features/orders/types/Order';
import {
	PAYMENT_CANCELLED_PATH,
	PAYMENT_ORDER_SEARCH_PARAM,
	PAYMENT_SUCCESS_PATH,
	orderSummaryPath,
	orderTicketsPath,
} from '@/shared/constants/routes';
import { customer, screening } from '@/test/fixtures';
import { apiUrl, hasCsrfToken, loggedInAs, server, setupMockApi } from '@/test/mockApi';
import { renderApp } from '@/test/renderApp';

setupMockApi();

const HTTP_FORBIDDEN = 403;
const ORDER_ID = 12;
const NOT_FOUND_HEADING = '404';

const payment = (status: OrderPayment['status']): OrderPayment => ({
	orderId: ORDER_ID,
	status,
	movieScreeningId: screening.id,
	seats: ['D6', 'D7'],
});

const paymentAnswer = (url: string, answer: OrderPayment) =>
	http.post(apiUrl(url), ({ request }) =>
		hasCsrfToken(request) ? HttpResponse.json(answer) : new HttpResponse(null, { status: HTTP_FORBIDDEN }),
	);

const confirmAnswer = (status: OrderPayment['status']) =>
	paymentAnswer(`/api/v1/orders/${ORDER_ID}/payment/confirm`, payment(status));

const cancelAnswer = (status: OrderPayment['status']) =>
	paymentAnswer(`/api/v1/orders/${ORDER_ID}/payment/cancel`, payment(status));

const successUrl = `${PAYMENT_SUCCESS_PATH}?${PAYMENT_ORDER_SEARCH_PARAM}=${ORDER_ID}`;
const cancelledUrl = `${PAYMENT_CANCELLED_PATH}?${PAYMENT_ORDER_SEARCH_PARAM}=${ORDER_ID}`;

describe('coming back from Stripe after paying', () => {
	it('confirms a paid order', async () => {
		server.use(loggedInAs(customer), confirmAnswer(OrderStatus.PAID));
		renderApp(successUrl);

		const result = await screen.findByRole('heading', { name: PAYMENT_RECEIVED_TITLE });

		expect(result).toBeInTheDocument();
	});

	it("links to the order's tickets", async () => {
		server.use(loggedInAs(customer), confirmAnswer(OrderStatus.PAID));
		renderApp(successUrl);

		const result = await screen.findByRole('link', { name: VIEW_YOUR_TICKETS_LABEL });

		expect(result).toHaveAttribute('href', orderTicketsPath(ORDER_ID));
	});

	it('waits while Stripe has not confirmed the payment yet', async () => {
		server.use(loggedInAs(customer), confirmAnswer(OrderStatus.PENDING));
		renderApp(successUrl);

		const result = await screen.findByRole('heading', { name: CONFIRMING_PAYMENT_TITLE });

		expect(result).toBeInTheDocument();
	});

	it('explains that the seat hold ran out', async () => {
		server.use(loggedInAs(customer), confirmAnswer(OrderStatus.EXPIRED));
		renderApp(successUrl);

		const result = await screen.findByRole('heading', { name: HOLD_RAN_OUT_TITLE });

		expect(result).toBeInTheDocument();
	});

	it('shows the missing page without an order in the address', async () => {
		server.use(loggedInAs(customer));
		renderApp(PAYMENT_SUCCESS_PATH);

		const result = await screen.findByRole('heading', { name: NOT_FOUND_HEADING });

		expect(result).toBeInTheDocument();
	});
});

describe('coming back from Stripe without paying', () => {
	it('offers to try the same seats again', async () => {
		server.use(loggedInAs(customer), cancelAnswer(OrderStatus.EXPIRED));
		renderApp(cancelledUrl);

		const result = await screen.findByRole('link', { name: TRY_AGAIN_LABEL });

		const expected = `${orderSummaryPath(screening.id)}?${new URLSearchParams({ [SEATS_SEARCH_PARAM]: toSeatsParam(payment(OrderStatus.EXPIRED).seats) })}`;
		expect(result).toHaveAttribute('href', expected);
	});

	it('says the payment was cancelled', async () => {
		server.use(loggedInAs(customer), cancelAnswer(OrderStatus.EXPIRED));
		renderApp(cancelledUrl);

		const result = await screen.findByRole('heading', { name: PAYMENT_CANCELLED_TITLE });

		expect(result).toBeInTheDocument();
	});

	it('goes to the success page when the order was paid after all', async () => {
		server.use(loggedInAs(customer), cancelAnswer(OrderStatus.PAID), confirmAnswer(OrderStatus.PAID));
		const app = renderApp(cancelledUrl);

		await waitFor(() => expect(app.pathname()).toBe(PAYMENT_SUCCESS_PATH));

		const result = await screen.findByRole('heading', { name: PAYMENT_RECEIVED_TITLE });
		expect(result).toBeInTheDocument();
	});

	it('shows the missing page without an order in the address', async () => {
		server.use(loggedInAs(customer));
		renderApp(PAYMENT_CANCELLED_PATH);

		const result = await screen.findByRole('heading', { name: NOT_FOUND_HEADING });

		expect(result).toBeInTheDocument();
	});
});
