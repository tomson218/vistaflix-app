// @vitest-environment jsdom
import { waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { useGetAllMovieScreeningsQuery } from '@/features/movieScreenings/api/queries/useGetAllMovieScreeningsQuery';
import { customer, screening } from '@/test/fixtures';
import { apiUrl, loggedInAs, pageOf, server, setupMockApi } from '@/test/mockApi';
import { renderQueryHook } from '@/test/renderQueryHook';

setupMockApi();

const query = { from: '2026-12-10T00:00:00.000Z', to: '2026-12-11T00:00:00.000Z', page: 2, pageSize: 12 };

describe('useGetAllMovieScreeningsQuery', () => {
	it('sends the date range and page as query parameters', async () => {
		let sentParams: Record<string, string> = {};
		server.use(
			loggedInAs(customer),
			http.get(apiUrl('/api/v1/movieScreenings'), ({ request }) => {
				sentParams = Object.fromEntries(new URL(request.url).searchParams);
				return HttpResponse.json(pageOf([screening]));
			}),
		);

		const { result } = renderQueryHook(() => useGetAllMovieScreeningsQuery(query));
		await waitFor(() => expect(result.current.isSuccess).toBe(true));

		const expected = { from: query.from, to: query.to, page: String(query.page), pageSize: String(query.pageSize) };
		expect(sentParams).toEqual(expected);
	});

	it('caches the page under its query, so each page and day has its own entry', async () => {
		server.use(http.get(apiUrl('/api/v1/movieScreenings'), () => HttpResponse.json(pageOf([screening]))));

		const { result, queryClient } = renderQueryHook(() => useGetAllMovieScreeningsQuery(query));
		await waitFor(() => expect(result.current.isSuccess).toBe(true));

		const expected = pageOf([screening]);
		expect(queryClient.getQueryData(['movieScreenings', query])).toEqual(expected);
	});
});
