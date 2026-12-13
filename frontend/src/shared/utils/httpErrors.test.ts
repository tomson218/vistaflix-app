import { AxiosError, AxiosHeaders } from 'axios';
import { describe, expect, it } from 'vitest';
import { getResponseStatus } from '@/shared/utils/httpErrors';

const errorWithStatus = (status: number) =>
	new AxiosError('Request failed', 'ERR_BAD_REQUEST', undefined, undefined, {
		status,
		statusText: '',
		data: null,
		headers: {},
		config: { headers: new AxiosHeaders() },
	});

describe('getResponseStatus', () => {
	it('reads the status of a failed response', () => {
		const result = getResponseStatus(errorWithStatus(404));

		const expected = 404;
		expect(result).toBe(expected);
	});

	it('is undefined when the server never answered', () => {
		const result = getResponseStatus(new AxiosError('Network Error', 'ERR_NETWORK'));

		expect(result).toBeUndefined();
	});

	it('is undefined for errors that are not from axios', () => {
		const result = getResponseStatus(new Error('boom'));

		expect(result).toBeUndefined();
	});
});
