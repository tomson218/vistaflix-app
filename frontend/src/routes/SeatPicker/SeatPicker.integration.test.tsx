// @vitest-environment jsdom
import { screen } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it } from 'vitest';
import { CONTINUE_TO_SUMMARY_LABEL, payLabel, seatButtonLabel } from '@/features/booking/constants/bookingText';
import { seatPickerPath } from '@/shared/constants/routes';
import { customer, movie, screening } from '@/test/fixtures';
import { apiUrl, loggedInAs, server, setupMockApi } from '@/test/mockApi';
import { renderApp } from '@/test/renderApp';

setupMockApi();

beforeEach(() => {
	server.use(
		loggedInAs(customer),
		http.get(apiUrl(`/api/v1/movieScreenings/${screening.id}`), () => HttpResponse.json(screening)),
		http.get(apiUrl(`/api/v1/movieScreenings/${screening.id}/seats`), () =>
			HttpResponse.json({ takenSeats: ['D6'] }),
		),
		http.get(apiUrl(`/api/v1/movies/${movie.id}`), () => HttpResponse.json(movie)),
	);
});

describe('picking seats', () => {
	it('disables the seats someone else has taken', async () => {
		renderApp(seatPickerPath(screening.id));

		const result = await screen.findByRole('button', { name: seatButtonLabel('D', 6, true) });
		expect(result).toBeDisabled();
	});

	it('carries the chosen seats and their total to the order summary', async () => {
		const app = renderApp(seatPickerPath(screening.id));

		await app.user.click(await screen.findByRole('button', { name: seatButtonLabel('D', 7, false) }));
		await app.user.click(screen.getByRole('button', { name: seatButtonLabel('D', 8, false) }));
		await app.user.click(screen.getByRole('button', { name: CONTINUE_TO_SUMMARY_LABEL }));

		const result = await screen.findByRole('button', { name: payLabel(2 * screening.ticketPrice) });
		expect(result).toBeEnabled();
	});
});
