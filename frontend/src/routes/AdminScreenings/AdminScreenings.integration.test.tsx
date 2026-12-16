// @vitest-environment jsdom
import { screen, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import {
	SCREENING_DESCRIPTION_ID,
	SCREENING_MOVIE_ID,
	SCREENING_PRICE_ID,
	SCREENING_TEXT_FIELDS,
} from '@/features/admin/constants/adminFields';
import {
	ADD_SCREENING_LABEL,
	DELETE_LABEL,
	SAVE_CHANGES_LABEL,
	deleteItemLabel,
	editItemLabel,
} from '@/features/admin/constants/adminText';
import type { ScreeningInput } from '@/features/admin/types/Admin';
import { ADMIN_SCREENINGS_PATH } from '@/shared/constants/routes';
import { admin, movie, screening } from '@/test/fixtures';
import { apiUrl, hasCsrfToken, loggedInAs, pageOf, server, setupMockApi } from '@/test/mockApi';
import { renderApp } from '@/test/renderApp';

setupMockApi();

const HTTP_CREATED = 201;
const HTTP_NO_CONTENT = 204;

const fieldId = (name: (typeof SCREENING_TEXT_FIELDS)[number]['name']) =>
	SCREENING_TEXT_FIELDS.find(field => field.name === name)!.id;

const byId = (id: string) => document.getElementById(id) as HTMLInputElement;

// A row button's name also carries the date and time, so match on its start.
const rowButton = (label: string) => screen.findByRole('button', { name: name => name.startsWith(label) });

// The admin panel with one film and its one upcoming screening.
const renderScreeningsPanel = () => {
	server.use(
		loggedInAs(admin),
		http.get(apiUrl('/api/v1/movies'), () => HttpResponse.json(pageOf([movie]))),
		http.get(apiUrl('/api/v1/movieScreenings'), () => HttpResponse.json(pageOf([screening]))),
	);

	return renderApp(ADMIN_SCREENINGS_PATH);
};

describe('managing screenings', () => {
	it('lists the upcoming screenings with their film', async () => {
		renderScreeningsPanel();

		const result = await screen.findByRole('cell', { name: movie.title });

		expect(result).toBeInTheDocument();
	});

	it('schedules a new screening', async () => {
		const sent: ScreeningInput[] = [];
		const app = renderScreeningsPanel();
		server.use(
			http.post(apiUrl('/api/v1/movieScreenings'), async ({ request }) => {
				sent.push((await request.json()) as ScreeningInput);
				return HttpResponse.json({ id: 99 }, { status: HTTP_CREATED });
			}),
		);
		await app.user.click(await screen.findByRole('button', { name: ADD_SCREENING_LABEL }));

		await app.user.selectOptions(byId(SCREENING_MOVIE_ID), String(movie.id));
		await app.user.type(byId(fieldId('name')), 'Late Show');
		await app.user.type(byId(fieldId('cinemaHall')), 'Hall B');
		await app.user.type(byId(fieldId('screeningDateTime')), '2027-01-15T21:30');
		await app.user.type(byId(SCREENING_PRICE_ID), '32.50');
		await app.user.type(byId(SCREENING_DESCRIPTION_ID), 'Original version.');
		const dialogButtons = screen.getAllByRole('button', { name: ADD_SCREENING_LABEL });
		await app.user.click(dialogButtons[dialogButtons.length - 1]);
		await waitFor(() => expect(sent).toHaveLength(1));

		const result = sent[0];

		const expected = {
			movieId: movie.id,
			name: 'Late Show',
			cinemaHall: 'Hall B',
			description: 'Original version.',
			ticketPrice: 3250,
			screeningDateTime: new Date(2027, 0, 15, 21, 30).toISOString(),
		};
		expect(result).toEqual(expected);
	});

	it('saves a changed hall', async () => {
		const sentHalls: string[] = [];
		const app = renderScreeningsPanel();
		server.use(
			http.put(apiUrl(`/api/v1/movieScreenings/${screening.id}`), async ({ request }) => {
				sentHalls.push(((await request.json()) as ScreeningInput).cinemaHall);
				return new HttpResponse(null, { status: HTTP_NO_CONTENT });
			}),
		);
		await app.user.click(await rowButton(editItemLabel(screening.name)));
		const hallField = byId(fieldId('cinemaHall'));

		await app.user.clear(hallField);
		await app.user.type(hallField, 'Hall C');
		await app.user.click(screen.getByRole('button', { name: SAVE_CHANGES_LABEL }));

		const expected = ['Hall C'];
		await waitFor(() => expect(sentHalls).toEqual(expected));
	});

	it('deletes a screening once the admin confirms', async () => {
		let isDeleted = false;
		const app = renderScreeningsPanel();
		server.use(
			http.delete(apiUrl(`/api/v1/movieScreenings/${screening.id}`), ({ request }) => {
				isDeleted = hasCsrfToken(request);
				return new HttpResponse(null, { status: HTTP_NO_CONTENT });
			}),
		);
		await app.user.click(await rowButton(deleteItemLabel(screening.name)));

		await app.user.click(await screen.findByRole('button', { name: DELETE_LABEL }));

		await waitFor(() => expect(isDeleted).toBe(true));
	});
});
