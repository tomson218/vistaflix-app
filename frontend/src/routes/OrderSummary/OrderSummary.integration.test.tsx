// @vitest-environment jsdom
import { screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { SEATS_TAKEN_MESSAGE, payLabel } from '@/features/booking/constants/bookingText';
import { SEATS_SEARCH_PARAM } from '@/features/booking/seatLayout';
import { orderSummaryPath } from '@/shared/constants/routes';
import { customer, movie, screening } from '@/test/fixtures';
import { apiUrl, hasCsrfToken, loggedInAs, server, setupMockApi } from '@/test/mockApi';
import { renderApp } from '@/test/renderApp';

setupMockApi();

const HTTP_FORBIDDEN = 403;
const HTTP_CONFLICT = 409;

describe('paying for the order', () => {
	it('explains that a seat was just taken when the API refuses the checkout', async () => {
		let takenSeats: string[] = [];
		server.use(
			loggedInAs(customer),
			http.get(apiUrl(`/api/v1/movieScreenings/${screening.id}`), () => HttpResponse.json(screening)),
			http.get(apiUrl(`/api/v1/movieScreenings/${screening.id}/seats`), () => HttpResponse.json({ takenSeats })),
			http.get(apiUrl(`/api/v1/movies/${movie.id}`), () => HttpResponse.json(movie)),
			// Someone else pays for D7 first.
			http.post(apiUrl('/api/v1/orders/checkout'), ({ request }) => {
				if (!hasCsrfToken(request)) {
					return new HttpResponse(null, { status: HTTP_FORBIDDEN });
				}

				takenSeats = ['D7'];
				return new HttpResponse(null, { status: HTTP_CONFLICT });
			}),
		);
		const app = renderApp(`${orderSummaryPath(screening.id)}?${SEATS_SEARCH_PARAM}=D7`);

		await app.user.click(await screen.findByRole('button', { name: payLabel(screening.ticketPrice) }));

		const result = await screen.findByText(SEATS_TAKEN_MESSAGE);
		expect(result).toBeInTheDocument();
	});
});
