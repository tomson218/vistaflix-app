import type { Movie } from '@/features/movies/types/Movie';
import { MovieRating } from '@/features/movies/components/MovieHeader/MovieRating';
import { MovieTags } from '@/features/movies/components/MovieHeader/MovieTags';
import type { MovieScreening } from '@/features/movieScreenings/types/MovieScreening';

// The loaded title, or the screening's name until the movie has loaded.
const headerTitle = (movie: Movie | undefined, fallbackTitle: string) => movie?.title || fallbackTitle;

// The original title when the movie has one that differs from its title.
const differentOriginalTitle = (movie?: Movie) => {
	const originalTitle = movie?.originalTitle;
	const isOriginalTitleDifferent = Boolean(originalTitle) && originalTitle !== movie?.title;

	return isOriginalTitleDifferent ? originalTitle : undefined;
};

// Genres and language, the title (plus the original one when it differs) and the rating.
export const MovieHeader = ({
	movie,
	fallbackTitle,
}: {
	// Undefined while the movie hasn't loaded; the header then shows only the fallback title.
	movie?: Movie;
	fallbackTitle: MovieScreening['name'];
}) => {
	const title = headerTitle(movie, fallbackTitle);
	const originalTitle = differentOriginalTitle(movie);

	return (
		<header className='space-y-3'>
			<MovieTags genres={movie?.genres} originalLanguage={movie?.originalLanguage} />

			<h1 className='text-2xl font-extrabold tracking-tight wrap-break-word text-foreground sm:text-4xl md:text-6xl'>
				{title}
			</h1>

			{originalTitle && <p className='text-sm text-muted-foreground italic'>Original title: {originalTitle}</p>}

			{movie && <MovieRating voteAverage={movie.voteAverage} voteCount={movie.voteCount} />}
		</header>
	);
};
