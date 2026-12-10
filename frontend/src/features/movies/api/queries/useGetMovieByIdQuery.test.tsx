// @vitest-environment jsdom
import { waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { useGetMovieByIdQuery } from '@/features/movies/api/queries/useGetMovieByIdQuery';
import { movie } from '@/test/fixtures';
import { apiUrl, server, setupMockApi } from '@/test/mockApi';
import { renderQueryHook } from '@/test/renderQueryHook';

setupMockApi();

// The order summary asks for the film before it knows the screening's film id (0 until then).
const UNKNOWN_MOVIE_ID = 0;

describe('useGetMovieByIdQuery', () => {
	it('returns the film', async () => {
		server.use(http.get(apiUrl(`/api/v1/movies/${movie.id}`), () => HttpResponse.json(movie)));

		const { result } = renderQueryHook(() => useGetMovieByIdQuery(movie.id));

		const expected = movie;
		await waitFor(() => expect(result.current.data).toEqual(expected));
	});

	it('waits without a request until the film id is known', () => {
		// No handler: any request would fail the test.
		const { result } = renderQueryHook(() => useGetMovieByIdQuery(UNKNOWN_MOVIE_ID));

		const expected = 'idle';
		expect(result.current.fetchStatus).toBe(expected);
	});
});
