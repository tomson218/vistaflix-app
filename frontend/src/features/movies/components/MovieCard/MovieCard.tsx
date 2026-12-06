import { Card } from '@/components/ui/card';
import type { Movie } from '@/features/movies/types/Movie';
import { MovieGenres } from '@/features/movies/components/MovieCard/MovieGenres';
import { MovieRatingAndYear } from '@/features/movies/components/MovieCard/MovieRatingAndYear';
import { MovieThumbnail } from '@/features/movies/components/MovieCard/MovieThumbnail';
import { MovieTitle } from '@/features/movies/components/MovieCard/MovieTitle';

// A compact, horizontal summary of a movie: poster, title, genres, rating and release year.
export const MovieCard = ({ movie }: { movie: Movie }) => (
	<Card className='flex-row items-start gap-4 p-4'>
		<MovieThumbnail posterPath={movie.posterPath} isAdult={movie.adult} />

		<section className='min-w-0 flex-1 space-y-2'>
			<MovieTitle title={movie.title} originalTitle={movie.originalTitle} />
			<MovieGenres genres={movie.genres} />
			<MovieRatingAndYear voteAverage={movie.voteAverage} releaseDate={movie.releaseDate} />
		</section>
	</Card>
);
