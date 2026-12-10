// @vitest-environment jsdom
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { useSaveMovieMutation } from '@/features/admin/api/mutations/useSaveMovieMutation';
import type { MovieInput } from '@/features/admin/types/Admin';
import { movie } from '@/test/fixtures';
import { apiUrl, pageOf, server, setupMockApi } from '@/test/mockApi';
import { renderQueryHook } from '@/test/renderQueryHook';

setupMockApi();

const HTTP_CREATED = 201;
const HTTP_NO_CONTENT = 204;

const { id } = movie;
const input: MovieInput = {
	title: movie.title,
	originalTitle: movie.originalTitle,
	originalLanguage: movie.originalLanguage,
	overview: movie.overview,
	genres: movie.genres,
	releaseDate: movie.releaseDate,
	posterPath: movie.posterPath,
	backdropPath: movie.backdropPath,
	adult: movie.adult,
};
const moviesKey = ['movies', { page: 1, pageSize: 12 }];

describe('useSaveMovieMutation', () => {
	it('creates a new film and marks the film lists as out of date', async () => {
		server.use(http.post(apiUrl('/api/v1/movies'), () => HttpResponse.json({ id }, { status: HTTP_CREATED })));
		const { result, queryClient } = renderQueryHook(() => useSaveMovieMutation());
		queryClient.setQueryData(moviesKey, pageOf([movie]));

		await result.current.mutateAsync(input);

		const isMovieListOutOfDate = queryClient.getQueryState(moviesKey)?.isInvalidated;
		expect(isMovieListOutOfDate).toBe(true);
	});

	it('updates an existing film and marks its own entry as out of date', async () => {
		server.use(http.put(apiUrl(`/api/v1/movies/${id}`), () => new HttpResponse(null, { status: HTTP_NO_CONTENT })));
		const { result, queryClient } = renderQueryHook(() => useSaveMovieMutation(id));
		queryClient.setQueryData(['movie', id], movie);

		await result.current.mutateAsync(input);

		const isMovieOutOfDate = queryClient.getQueryState(['movie', id])?.isInvalidated;
		expect(isMovieOutOfDate).toBe(true);
	});
});
