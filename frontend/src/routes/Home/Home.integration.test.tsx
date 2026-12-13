// @vitest-environment jsdom
import { screen, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { HOME_PATH, LOGIN_PATH, screeningDetailsPath } from '@/shared/constants/routes';
import { HTTP_UNAUTHORIZED } from '@/shared/utils/httpErrors';
import { customer, movie, screening } from '@/test/fixtures';
import { apiUrl, loggedInAs, pageOf, server, setupMockApi } from '@/test/mockApi';
import { renderApp } from '@/test/renderApp';

setupMockApi();

describe('the programme', () => {
	it("opens a screening's details from the list", async () => {
		server.use(
			loggedInAs(customer),
			http.get(apiUrl('/api/v1/movieScreenings'), () => HttpResponse.json(pageOf([screening]))),
			http.get(apiUrl(`/api/v1/movieScreenings/${screening.id}`), () => HttpResponse.json(screening)),
			http.get(apiUrl(`/api/v1/movies/${movie.id}`), () => HttpResponse.json(movie)),
			http.get(apiUrl(`/api/v1/movies/${movie.id}`), () => HttpResponse.json(movie)),
		);
		const app = renderApp(HOME_PATH);

		await app.user.click(await screen.findByText(screening.name));

		const expected = screeningDetailsPath(screening.id);
		await waitFor(() => expect(app.pathname()).toBe(expected));
	});

	it('sends the user to the login page when the session ends', async () => {
		let isSessionActive = true;
		server.use(
			http.get(apiUrl('/api/v1/auth/me'), () =>
				isSessionActive ? HttpResponse.json(customer) : new HttpResponse(null, { status: HTTP_UNAUTHORIZED }),
			),
			// The session runs out while the programme loads, and the refresh is refused too (the default handler).
			http.get(apiUrl('/api/v1/movieScreenings'), () => {
				isSessionActive = false;
				return new HttpResponse(null, { status: HTTP_UNAUTHORIZED });
			}),
		);
		const app = renderApp(HOME_PATH);

		const expected = LOGIN_PATH;
		await waitFor(() => expect(app.pathname()).toBe(expected));
	});
});
