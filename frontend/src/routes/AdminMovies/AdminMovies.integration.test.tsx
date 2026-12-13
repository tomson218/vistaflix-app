// @vitest-environment jsdom
import { screen, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { ADMIN_MOVIES_PATH, HOME_PATH } from '@/shared/constants/routes';
import { admin, customer, movie } from '@/test/fixtures';
import { apiUrl, loggedInAs, pageOf, server, setupMockApi } from '@/test/mockApi';
import { renderApp } from '@/test/renderApp';

setupMockApi();

describe('the admin panel', () => {
	it('lists the films for an admin', async () => {
		server.use(
			loggedInAs(admin),
			http.get(apiUrl('/api/v1/movies'), () => HttpResponse.json(pageOf([movie]))),
		);
		renderApp(ADMIN_MOVIES_PATH);

		const result = await screen.findByText(movie.title);
		expect(result).toBeInTheDocument();
	});

	it('sends a customer to the programme instead', async () => {
		server.use(
			loggedInAs(customer),
			http.get(apiUrl('/api/v1/movieScreenings'), () => HttpResponse.json(pageOf([]))),
		);
		const app = renderApp(ADMIN_MOVIES_PATH);

		const expected = HOME_PATH;
		await waitFor(() => expect(app.pathname()).toBe(expected));
	});
});
