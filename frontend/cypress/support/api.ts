import type { MovieInput, ScreeningInput } from '@/features/admin/types/Admin';
import type { Login, Register } from '@/features/auth/types/Auth';
import { Genre } from '@/features/movies/types/Movie';

// Set up and clean up test data straight through the API, so each spec only clicks through what it tests.

type Id = { id: number };

const CSRF_HEADER = 'X-CSRF-Token';
const TICKET_PRICE = 2450;
const SCREENING_HOUR = 18;
const SCREENING_MINUTE = 30;

const apiUrl = (path: string) => `${Cypress.expose('apiUrl')}${path}`;

export const ADMIN: Login = { email: Cypress.expose('adminEmail'), password: Cypress.expose('adminPassword') };

// A suffix that keeps names and e-mails unique across runs against the same database.
export const uniqueSuffix = () => `${Date.now()}-${Cypress._.random(1000, 9999)}`;

// A state-changing request needs the CSRF token, like every request the app sends.
export const apiRequest = <Body>(method: string, path: string, body?: object) =>
	cy
		.request<{ token: string }>(apiUrl('/api/v1/auth/csrf'))
		.its('body.token')
		.then(token => cy.request<Body>({ method, url: apiUrl(path), body, headers: { [CSRF_HEADER]: token } }));

// Logs in through the API and keeps the cookies for the rest of the spec (cy.session caches them).
export const logInAs = (credentials: Login) =>
	cy.session(credentials.email, () => {
		apiRequest('POST', '/api/v1/auth/login', credentials);
	});

export const newCustomer = (): Register => ({
	firstName: 'John',
	lastName: 'Smith',
	email: `e2e-${uniqueSuffix()}@example.com`,
	password: 'Secret123!',
	phoneNumber: '+44 7700 900123',
});

export const registerByApi = (customer: Register) => apiRequest('POST', '/api/v1/auth/register', customer);

// Tomorrow evening in the browser's time zone, so the screening shows on tomorrow's programme.
export const tomorrowEvening = () => {
	const now = new Date();
	return new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, SCREENING_HOUR, SCREENING_MINUTE);
};

export const movieInput = (title: string): MovieInput => ({
	title,
	originalTitle: title,
	originalLanguage: 'en',
	overview: 'A courier races across a frozen border.',
	genres: [Genre.DRAMA],
	releaseDate: '2026-10-23T00:00:00Z',
	posterPath: '',
	backdropPath: '',
	adult: false,
});

export type TestScreening = { movieId: number; screening: ScreeningInput & Id };

// A film with one screening tomorrow evening, added as the admin.
export const createScreeningByApi = () => {
	const suffix = uniqueSuffix();
	logInAs(ADMIN);

	return apiRequest<Id>('POST', '/api/v1/movies', movieInput(`E2E film ${suffix}`)).then(({ body: movie }) => {
		const screening: ScreeningInput = {
			movieId: movie.id,
			name: `E2E screening ${suffix}`,
			description: 'Created by the end-to-end tests.',
			cinemaHall: 'Hall E2E',
			screeningDateTime: tomorrowEvening().toISOString(),
			ticketPrice: TICKET_PRICE,
		};

		return apiRequest<Id>('POST', '/api/v1/movieScreenings', screening).then(({ body }): TestScreening => ({
			movieId: movie.id,
			screening: { ...screening, id: body.id },
		}));
	});
};

// Removes a film and its screenings as the admin. The API refuses while they have tickets.
export const deleteMovieByApi = (movieId: number | undefined) => {
	const isMovieCreated = movieId !== undefined;

	if (!isMovieCreated) {
		return;
	}

	logInAs(ADMIN);
	apiRequest('DELETE', `/api/v1/movies/${movieId}`);
};
