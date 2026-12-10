import {
	MOVIE_GENRES_ID,
	MOVIE_OVERVIEW_ID,
	MOVIE_TEXT_FIELDS,
	SCREENING_DESCRIPTION_ID,
	SCREENING_MOVIE_ID,
	SCREENING_PRICE_ID,
	SCREENING_TEXT_FIELDS,
} from '@/features/admin/constants/adminFields';
import { ADD_FILM_LABEL, ADD_SCREENING_LABEL } from '@/features/admin/constants/adminText';
import type { MovieFormValues, ScreeningFormValues } from '@/features/admin/types/Admin';
import { toDateTimeLocal } from '@/features/admin/utils/screeningForm';
import { Genre } from '@/features/movies/types/Movie';
import { ADMIN_MOVIES_PATH, ADMIN_SCREENINGS_PATH, programmeDayPath } from '@/shared/constants/routes';
import { getGenreTitle } from '@/shared/utils/genres';
import { ADMIN, deleteMovieByApi, logInAs, tomorrowEvening, uniqueSuffix } from '../support/api';

type Id = { id: number };

const dialog = () => cy.get('[role="dialog"]');

// Types into each text field that has a value; empty ones stay empty.
const fillFields = <Values>(
	fields: { id: string; name: keyof Values }[],
	values: Partial<Record<keyof Values, string>>,
) => {
	fields.forEach(({ id, name }) => {
		const value = values[name];

		if (value) {
			cy.get(`#${id}`).type(value);
		}
	});
};

describe('the admin panel', () => {
	let movieId: number | undefined;

	beforeEach(() => logInAs(ADMIN));

	after(() => deleteMovieByApi(movieId));

	it('adds a film, schedules a screening for it, and customers see it in the programme', () => {
		const suffix = uniqueSuffix();
		const title = `E2E film ${suffix}`;
		const screeningName = `E2E screening ${suffix}`;
		const startsAt = tomorrowEvening();
		cy.intercept('POST', '**/api/v1/movies').as('createMovie');

		cy.visit(ADMIN_MOVIES_PATH);
		cy.get('main').contains('button', ADD_FILM_LABEL).click();
		fillFields<MovieFormValues>(MOVIE_TEXT_FIELDS, {
			title,
			originalTitle: title,
			originalLanguage: 'en',
			releaseDate: '2026-10-23',
		});
		cy.get(`#${MOVIE_OVERVIEW_ID}`).type('A courier races across a frozen border.');
		cy.get(`#${MOVIE_GENRES_ID}`).click();
		cy.contains('[role="option"]', getGenreTitle(Genre.DRAMA)).click();
		// Clicking outside closes the genre list without closing the dialog.
		dialog().find('h2').click();
		dialog().contains('button', ADD_FILM_LABEL).click();
		cy.wait('@createMovie').then(({ response }) => {
			movieId = (response?.body as Id).id;
		});

		cy.visit(ADMIN_SCREENINGS_PATH);
		cy.get('main').contains('button', ADD_SCREENING_LABEL).click();
		cy.get(`#${SCREENING_MOVIE_ID}`).select(title);
		fillFields<ScreeningFormValues>(SCREENING_TEXT_FIELDS, {
			name: screeningName,
			cinemaHall: 'Hall E2E',
			screeningDateTime: toDateTimeLocal(startsAt),
		});
		cy.get(`#${SCREENING_PRICE_ID}`).type('24.50');
		cy.get(`#${SCREENING_DESCRIPTION_ID}`).type('Created by the end-to-end tests.');
		dialog().contains('button', ADD_SCREENING_LABEL).click();
		dialog().should('not.exist');
		cy.visit(programmeDayPath(startsAt));

		cy.contains(screeningName).should('be.visible');
	});
});
