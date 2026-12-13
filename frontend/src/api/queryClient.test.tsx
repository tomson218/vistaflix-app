// @vitest-environment jsdom
import { waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { ME_QUERY_KEY } from '@/features/auth/api/queries/useMeQuery';
import { useGetMovieByIdQuery } from '@/features/movies/api/queries/useGetMovieByIdQuery';
import { HTTP_UNAUTHORIZED } from '@/shared/utils/httpErrors';
import { customer, movie } from '@/test/fixtures';
import { apiUrl, server, setupMockApi } from '@/test/mockApi';
import { renderQueryHook } from '@/test/renderQueryHook';

setupMockApi();

describe('createQueryClient', () => {
	it('re-checks the session, without retrying, when a data query gets 401', async () => {
		let movieRequestCount = 0;
		server.use(
			http.get(apiUrl(`/api/v1/movies/${movie.id}`), () => {
				movieRequestCount += 1;
				return new HttpResponse(null, { status: HTTP_UNAUTHORIZED });
			}),
		);

		const { result, queryClient } = renderQueryHook(() => useGetMovieByIdQuery(movie.id));
		queryClient.setQueryData(ME_QUERY_KEY, customer);
		await waitFor(() => expect(result.current.isError).toBe(true));

		// One request: the session refresh fails (default handler), and a 401 is never retried.
		const expected = { isSessionOutOfDate: true, movieRequestCount: 1 };
		expect({
			isSessionOutOfDate: queryClient.getQueryState(ME_QUERY_KEY)?.isInvalidated,
			movieRequestCount,
		}).toEqual(expected);
	});
});
