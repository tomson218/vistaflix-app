import type { MovieFormValues, ScreeningFormValues } from '@/features/admin/types/Admin';
import type { FormFieldConfig } from '@/shared/types/FormFieldConfig';

export const MOVIE_TEXT_FIELDS: FormFieldConfig<MovieFormValues>[] = [
	{ name: 'title', id: 'movie-title', label: 'Title' },
	{ name: 'originalTitle', id: 'movie-original-title', label: 'Original title' },
	{ name: 'originalLanguage', id: 'movie-original-language', label: 'Original language', placeholder: 'en' },
	{ name: 'releaseDate', id: 'movie-release-date', label: 'Release date', type: 'date' },
	{ name: 'posterPath', id: 'movie-poster-path', label: 'Poster (TMDB path or URL)', placeholder: '/abc123.jpg' },
	{
		name: 'backdropPath',
		id: 'movie-backdrop-path',
		label: 'Backdrop (TMDB path or URL)',
		placeholder: '/abc123.jpg',
	},
];

export const SCREENING_TEXT_FIELDS: FormFieldConfig<ScreeningFormValues>[] = [
	{ name: 'name', id: 'screening-name', label: 'Name', placeholder: 'Evening Premiere' },
	{ name: 'cinemaHall', id: 'screening-hall', label: 'Hall', placeholder: 'Hall A' },
	{ name: 'screeningDateTime', id: 'screening-date-time', label: 'Starts at', type: 'datetime-local' },
];
