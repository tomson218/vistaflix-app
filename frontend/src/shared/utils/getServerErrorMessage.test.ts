import { AxiosError, AxiosHeaders } from 'axios';
import { describe, expect, it } from 'vitest';
import { GENERIC_SERVER_ERROR_MESSAGE } from '@/shared/constants/formErrors';
import { getServerErrorMessage } from '@/shared/utils/getServerErrorMessage';

// A FastEndpoints 409 response with the given errors.
const conflictError = (errors: Record<string, string[]>) =>
	new AxiosError('Request failed', 'ERR_BAD_REQUEST', undefined, undefined, {
		status: 409,
		statusText: 'Conflict',
		data: { statusCode: 409, message: 'One or more errors occurred!', errors },
		headers: {},
		config: { headers: new AxiosHeaders() },
	});

describe('getServerErrorMessage', () => {
	it("returns the server's first message", () => {
		const hasTickets = 'This screening has sold or reserved tickets.';

		const result = getServerErrorMessage(conflictError({ generalErrors: [hasTickets] }));

		const expected = hasTickets;
		expect(result).toBe(expected);
	});

	it('falls back to a generic message for an error without a body', () => {
		const result = getServerErrorMessage(new Error('Network Error'));

		const expected = GENERIC_SERVER_ERROR_MESSAGE;
		expect(result).toBe(expected);
	});
});
