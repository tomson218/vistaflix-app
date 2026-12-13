import { describe, expect, it } from 'vitest';
import type { MovieFormValues, MovieListItem } from '@/features/admin/types/Admin';
import { toMovieFormValues, toMovieInput } from '@/features/admin/utils/movieForm';
import { Genre } from '@/features/movies/types/Movie';

const formValues: MovieFormValues = {
	title: 'Northbound',
	originalTitle: 'Na Północ',
	originalLanguage: 'pl',
	overview: 'A courier races across a frozen border.',
	genres: [Genre.ACTION],
	releaseDate: '2026-10-23',
	posterPath: '',
	backdropPath: '',
	adult: false,
};

describe('toMovieInput', () => {
	it('sends the release date as midnight UTC', () => {
		const result = toMovieInput(formValues).releaseDate;

		const expected = '2026-10-23T00:00:00Z';
		expect(result).toBe(expected);
	});
});

describe('toMovieFormValues', () => {
	it("takes the release day from the API's date", () => {
		const movie = {
			...formValues,
			id: 8,
			releaseDate: '2026-10-23T00:00:00Z',
			mediaType: 'movie',
			popularity: 84.7,
			video: false,
			voteAverage: 7.3,
			voteCount: 1102,
		} satisfies MovieListItem;

		const result = toMovieFormValues(movie);

		const expected = formValues;
		expect(result).toEqual(expected);
	});
});
