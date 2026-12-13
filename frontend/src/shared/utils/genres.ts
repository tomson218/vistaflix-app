import { Genre } from '@/features/movies/types/Movie';

const genreTitles: Record<Genre, string> = {
	[Genre.COMEDY]: 'Comedy',
	[Genre.ACTION]: 'Action',
	[Genre.DRAMA]: 'Drama',
	[Genre.HORROR]: 'Horror',
	[Genre.SCI_FI]: 'Sci-Fi',
	[Genre.ROMANCE]: 'Romance',
	[Genre.THRILLER]: 'Thriller',
	[Genre.ANIMATION]: 'Animation',
};

export const getGenreTitle = (genre: Genre): string => genreTitles[genre] ?? String(genre);
