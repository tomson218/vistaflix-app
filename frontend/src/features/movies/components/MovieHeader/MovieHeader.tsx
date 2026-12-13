import type { Movie } from '@/features/movies/types/Movie';
import { MovieRating } from '@/features/movies/components/MovieHeader/MovieRating';
import { MovieTags } from '@/features/movies/components/MovieHeader/MovieTags';
import type { MovieScreening } from '@/features/movieScreenings/types/MovieScreening';

// Genres and language, the title (plus the original one when it differs) and the rating.
export const MovieHeader = ({
	movie,
	fallbackTitle,
}: {
	// Undefined while the movie hasn't loaded; the header then shows only the fallback title.
	movie?: Movie;
	fallbackTitle: MovieScreening['name'];
}) => {
	const title = movie?.title || fallbackTitle;
	const hasOriginalTitle = Boolean(movie?.originalTitle);
	const isOriginalTitleDifferent = movie?.originalTitle !== movie?.title;
	const showsOriginalTitle = hasOriginalTitle && isOriginalTitleDifferent;

	return (
		<header className='space-y-3'>
			<MovieTags genres={movie?.genres} originalLanguage={movie?.originalLanguage} />

			<h1 className='text-4xl font-extrabold tracking-tight text-foreground md:text-6xl'>{title}</h1>

			{showsOriginalTitle && (
				<p className='text-sm text-muted-foreground italic'>Original title: {movie?.originalTitle}</p>
			)}

			{movie && <MovieRating voteAverage={movie.voteAverage} voteCount={movie.voteCount} />}
		</header>
	);
};
