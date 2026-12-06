// A local, on-brand film reel (public/poster-placeholder.svg).
export const PLACEHOLDER_IMAGE_URL = '/poster-placeholder.svg';
export const TMDB_IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/original';

// Poster and backdrop paths are either full URLs or TMDB paths; movies without artwork get a placeholder.
export const getImageUrl = (path?: string | null) => {
	if (!path) return PLACEHOLDER_IMAGE_URL;
	return path.startsWith('http') ? path : `${TMDB_IMAGE_BASE_URL}${path}`;
};
