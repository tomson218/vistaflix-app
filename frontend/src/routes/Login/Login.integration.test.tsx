// @vitest-environment jsdom
import { screen, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { LOGIN_FIELDS } from '@/features/auth/constants/authFields';
import { INVALID_CREDENTIALS_MESSAGE } from '@/features/auth/constants/authMessages';
import type { Login } from '@/features/auth/types/Auth';
import { HOME_PATH, LOGIN_PATH } from '@/shared/constants/routes';
import { HTTP_UNAUTHORIZED } from '@/shared/utils/httpErrors';
import { PASSWORD, customer, screening } from '@/test/fixtures';
import { apiUrl, hasCsrfToken, pageOf, server, setupMockApi } from '@/test/mockApi';
import { renderApp } from '@/test/renderApp';

setupMockApi();

const HTTP_FORBIDDEN = 403;

const fieldLabel = (name: keyof Login) => LOGIN_FIELDS.find(field => field.name === name)!.label;

// Types the credentials and presses Enter, as a user submitting the form.
const logIn = async (user: ReturnType<typeof renderApp>['user'], email: string, password: string) => {
	await user.type(await screen.findByLabelText(fieldLabel('email')), email);
	await user.type(screen.getByLabelText(fieldLabel('password')), `${password}{Enter}`);
};

describe('logging in', () => {
	it('sends a visitor who is not logged in to the login page', async () => {
		const app = renderApp(HOME_PATH);

		const expected = LOGIN_PATH;
		await waitFor(() => expect(app.pathname()).toBe(expected));
	});

	it('logs in with the CSRF token and returns to the page that asked for it', async () => {
		let isLoggedIn = false;
		server.use(
			http.get(apiUrl('/api/v1/auth/me'), () =>
				isLoggedIn ? HttpResponse.json(customer) : new HttpResponse(null, { status: HTTP_UNAUTHORIZED }),
			),
			http.post(apiUrl('/api/v1/auth/login'), ({ request }) => {
				if (!hasCsrfToken(request)) {
					return HttpResponse.json({ code: 'invalid_csrf_token' }, { status: HTTP_FORBIDDEN });
				}

				isLoggedIn = true;
				return HttpResponse.json(customer);
			}),
			http.get(apiUrl('/api/v1/movieScreenings'), () => HttpResponse.json(pageOf([screening]))),
		);
		const app = renderApp(HOME_PATH);

		await logIn(app.user, customer.email, PASSWORD);

		const result = await screen.findByText(screening.name);
		expect(result).toBeInTheDocument();
	});

	it('shows an error for a wrong password', async () => {
		server.use(
			http.post(apiUrl('/api/v1/auth/login'), () => new HttpResponse(null, { status: HTTP_UNAUTHORIZED })),
		);
		const app = renderApp(LOGIN_PATH);

		await logIn(app.user, customer.email, 'Wrong123!');

		const result = await screen.findByRole('alert');
		const expected = INVALID_CREDENTIALS_MESSAGE;
		expect(result).toHaveTextContent(expected);
	});
});
