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
		expect(getResponseStatus(errorWithStatus(404))).toBe(404);
	});

	it('is undefined when the server never answered', () => {
		expect(getResponseStatus(new AxiosError('Network Error', 'ERR_NETWORK'))).toBeUndefined();
	});

	it('is undefined for errors that are not from axios', () => {
		expect(getResponseStatus(new Error('boom'))).toBeUndefined();
	});
});
