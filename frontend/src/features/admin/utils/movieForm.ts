import type { MovieFormValues, MovieInput, MovieListItem } from '@/features/admin/types/Admin';

export const EMPTY_MOVIE_FORM: MovieFormValues = {
	title: '',
	originalTitle: '',
	originalLanguage: '',
	overview: '',
	genres: [],
	releaseDate: '',
	posterPath: '',
	backdropPath: '',
	adult: false,
};

// The API sends the release date as midnight UTC, so its date part is the release day.
// The form's starting values: empty for a new film, the film's own when editing.
export const movieFormDefaults = (movie?: MovieListItem): MovieFormValues => {
	const isNewMovie = movie === undefined;

	return isNewMovie ? EMPTY_MOVIE_FORM : toMovieFormValues(movie);
};

export const toMovieFormValues = (movie: MovieListItem): MovieFormValues => ({
	title: movie.title,
	originalTitle: movie.originalTitle,
	originalLanguage: movie.originalLanguage,
	overview: movie.overview,
	genres: movie.genres,
	releaseDate: movie.releaseDate.slice(0, 10),
	posterPath: movie.posterPath,
	backdropPath: movie.backdropPath,
	adult: movie.adult,
});

export const toMovieInput = (values: MovieFormValues): MovieInput => ({
	...values,
	releaseDate: `${values.releaseDate}T00:00:00Z`,
});
