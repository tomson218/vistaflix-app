// @vitest-environment jsdom
import { screen, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { REGISTER_ACCOUNT_FIELDS, REGISTER_NAME_FIELDS } from '@/features/auth/constants/authFields';
import { CREATE_ACCOUNT_LABEL } from '@/features/auth/constants/authText';
import type { Register, RegisterFormValues } from '@/features/auth/types/Auth';
import { HOME_PATH, REGISTER_PATH } from '@/shared/constants/routes';
import { HTTP_UNAUTHORIZED } from '@/shared/utils/httpErrors';
import { PASSWORD, customer } from '@/test/fixtures';
import { apiUrl, pageOf, server, setupMockApi } from '@/test/mockApi';
import { renderApp } from '@/test/renderApp';

setupMockApi();

const HTTP_CONFLICT = 409;
const EMAIL_TAKEN_MESSAGE = 'This e-mail is already registered.';

const fieldLabel = (name: keyof RegisterFormValues) =>
	[...REGISTER_NAME_FIELDS, ...REGISTER_ACCOUNT_FIELDS].find(field => field.name === name)!.label;

const newAccount: RegisterFormValues = {
	firstName: customer.firstName,
	lastName: customer.lastName,
	email: customer.email,
	phoneNumber: customer.phoneNumber,
	password: PASSWORD,
	confirmPassword: PASSWORD,
};

const fillInTheForm = async (user: ReturnType<typeof renderApp>['user']) => {
	for (const [name, value] of Object.entries(newAccount)) {
		await user.type(await screen.findByLabelText(fieldLabel(name as keyof RegisterFormValues)), value);
	}

	await user.click(screen.getByRole('button', { name: CREATE_ACCOUNT_LABEL }));
};

describe('creating an account', () => {
	it('sends the new account without the password confirmation', async () => {
		const sent: Register[] = [];
		server.use(
			http.post(apiUrl('/api/v1/auth/register'), async ({ request }) => {
				sent.push((await request.json()) as Register);
				return HttpResponse.json(customer);
			}),
			http.get(apiUrl('/api/v1/movieScreenings'), () => HttpResponse.json(pageOf([]))),
		);
		const app = renderApp(REGISTER_PATH);

		await fillInTheForm(app.user);
		await waitFor(() => expect(sent).toHaveLength(1));

		const expected: Register = {
			firstName: newAccount.firstName,
			lastName: newAccount.lastName,
			email: newAccount.email,
			phoneNumber: newAccount.phoneNumber,
			password: newAccount.password,
		};
		expect(sent[0]).toEqual(expected);
	});

	it('logs the new user in and opens the programme', async () => {
		let isRegistered = false;
		server.use(
			http.get(apiUrl('/api/v1/auth/me'), () =>
				isRegistered ? HttpResponse.json(customer) : new HttpResponse(null, { status: HTTP_UNAUTHORIZED }),
			),
			http.post(apiUrl('/api/v1/auth/register'), () => {
				isRegistered = true;
				return HttpResponse.json(customer);
			}),
			http.get(apiUrl('/api/v1/movieScreenings'), () => HttpResponse.json(pageOf([]))),
		);
		const app = renderApp(REGISTER_PATH);

		await fillInTheForm(app.user);

		const expected = HOME_PATH;
		await waitFor(() => expect(app.pathname()).toBe(expected));
	});

	it("shows the API's reason when the e-mail is taken", async () => {
		server.use(
			http.post(apiUrl('/api/v1/auth/register'), () =>
				HttpResponse.json({ errors: { email: [EMAIL_TAKEN_MESSAGE] } }, { status: HTTP_CONFLICT }),
			),
		);
		const app = renderApp(REGISTER_PATH);

		await fillInTheForm(app.user);

		const result = await screen.findByText(EMAIL_TAKEN_MESSAGE);
		expect(result).toBeInTheDocument();
	});
});
