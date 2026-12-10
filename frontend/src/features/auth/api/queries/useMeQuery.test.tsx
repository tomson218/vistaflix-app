// @vitest-environment jsdom
import { waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { useMeQuery } from '@/features/auth/api/queries/useMeQuery';
import { HTTP_UNAUTHORIZED, getResponseStatus } from '@/shared/utils/httpErrors';
import { customer } from '@/test/fixtures';
import { apiUrl, loggedInAs, server, setupMockApi } from '@/test/mockApi';
import { renderQueryHook } from '@/test/renderQueryHook';

setupMockApi();

describe('useMeQuery', () => {
	it('returns the logged-in user', async () => {
		server.use(loggedInAs(customer));

		const { result } = renderQueryHook(() => useMeQuery());

		const expected = customer;
		await waitFor(() => expect(result.current.data).toEqual(expected));
	});

	it('refreshes an expired session and asks again', async () => {
		let isSessionRefreshed = false;
		server.use(
			http.get(apiUrl('/api/v1/auth/me'), () =>
				isSessionRefreshed
					? HttpResponse.json(customer)
					: new HttpResponse(null, { status: HTTP_UNAUTHORIZED }),
			),
			http.post(apiUrl('/api/v1/auth/refresh'), () => {
				isSessionRefreshed = true;
				return new HttpResponse(null, { status: 200 });
			}),
		);

		const { result } = renderQueryHook(() => useMeQuery());

		const expected = customer;
		await waitFor(() => expect(result.current.data).toEqual(expected));
	});

	it('fails with 401, asking only once, when nobody is logged in', async () => {
		let meRequestCount = 0;
		server.use(
			http.get(apiUrl('/api/v1/auth/me'), () => {
				meRequestCount += 1;
				return new HttpResponse(null, { status: HTTP_UNAUTHORIZED });
			}),
		);

		const { result } = renderQueryHook(() => useMeQuery());
		await waitFor(() => expect(getResponseStatus(result.current.error)).toBe(HTTP_UNAUTHORIZED));

		const expected = 1;
		expect(meRequestCount).toBe(expected);
	});
});
