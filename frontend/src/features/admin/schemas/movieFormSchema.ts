import { z } from 'zod';
import { zCreateMovieRequest } from '@/api/generated/zod.gen';

export const LANGUAGE_CODE_MESSAGE = "Use a two-letter language code, e.g. 'en'.";
export const GENRES_REQUIRED_MESSAGE = 'Choose at least one genre.';

const { shape } = zCreateMovieRequest;

// The generated request schema, with the "required" rules the backend checks (NotEmpty doesn't reach OpenAPI)
// and the release date as the date input's "2026-12-24" text.
export const movieFormSchema = zCreateMovieRequest.extend({
	title: shape.title.trim().min(1, 'Enter the title.'),
	originalTitle: shape.originalTitle.trim().min(1, 'Enter the original title.'),
	// Replaces the generated pattern check, whose message is zod's generic one.
	originalLanguage: z.string().regex(/^[a-z]{2}$/, LANGUAGE_CODE_MESSAGE),
	overview: shape.overview.trim().min(1, 'Enter a short overview.'),
	genres: shape.genres.min(1, GENRES_REQUIRED_MESSAGE),
	releaseDate: z.iso.date('Choose the release date.'),
	posterPath: shape.posterPath.trim(),
	backdropPath: shape.backdropPath.trim(),
});
