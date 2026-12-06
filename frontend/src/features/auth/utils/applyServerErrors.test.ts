import { AxiosError, AxiosHeaders } from 'axios';
import { describe, expect, it, vi } from 'vitest';
import { GENERIC_SERVER_ERROR_MESSAGE, SERVER_ERROR_FIELD } from '@/features/auth/constants/formErrors';
import { applyServerErrors } from '@/features/auth/utils/applyServerErrors';

type LoginForm = { email: string; password: string };

const FORM_FIELDS = ['email', 'password'] as const;

// A FastEndpoints 400 response with the given errors.
const validationError = (errors: Record<string, string[]>) =>
	new AxiosError('Request failed', 'ERR_BAD_REQUEST', undefined, undefined, {
		status: 400,
		statusText: 'Bad Request',
		data: { statusCode: 400, message: 'One or more errors occurred!', errors },
		headers: {},
		config: { headers: new AxiosHeaders() },
	});

describe('applyServerErrors', () => {
	it('puts field errors on their fields, turning PascalCase keys into camelCase', () => {
		const setError = vi.fn();
		const emailTaken = 'Email is taken.';

		applyServerErrors<LoginForm>(validationError({ Email: [emailTaken] }), setError, FORM_FIELDS);

		const result = setError.mock.calls;
		const expected = [['email', { message: emailTaken }]];
		expect(result).toEqual(expected);
	});

	it('shows errors for other fields as a form error', () => {
		const setError = vi.fn();
		const wrongCredentials = 'Wrong e-mail or password.';
		const tokenExpired = 'Expired.';
		const error = validationError({ generalErrors: [wrongCredentials], token: [tokenExpired] });

		applyServerErrors<LoginForm>(error, setError, FORM_FIELDS);

		const result = setError.mock.calls;
		const expected = [[SERVER_ERROR_FIELD, { message: `${wrongCredentials} ${tokenExpired}` }]];
		expect(result).toEqual(expected);
	});

	it('shows a generic message when the error is not a validation response', () => {
		const setError = vi.fn();

		applyServerErrors<LoginForm>(new AxiosError('Network Error', 'ERR_NETWORK'), setError, FORM_FIELDS);

		const result = setError.mock.calls;
		const expected = [[SERVER_ERROR_FIELD, { message: GENERIC_SERVER_ERROR_MESSAGE }]];
		expect(result).toEqual(expected);
	});
});
