import { Star } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Card } from '@/components/ui/card';
import type { Movie } from '@/features/movies/types/Movie';
import { getGenreTitle } from '@/shared/utils/genres';
import { FallbackImage } from '@/shared/components/FallbackImage';

// A compact, horizontal summary of a movie: poster, title, genres, rating and release year.
export const MovieCard = ({ movie }: { movie: Movie }) => {
	const releaseDate = new Date(movie.releaseDate);

	return (
		<Card className='flex-row items-start gap-4 p-4'>
			<figure className='relative w-20 shrink-0 overflow-hidden rounded-lg border border-border bg-muted sm:w-24'>
				<FallbackImage path={movie.posterPath} className='aspect-[2/3] w-full object-cover' />
				{movie.adult && (
					<Badge variant='destructive' className='absolute top-1.5 left-1.5 px-1.5 text-[10px] font-bold'>
						18+
					</Badge>
				)}
			</figure>

			<section className='min-w-0 flex-1 space-y-2'>
				<hgroup>
					<h2 className='truncate text-lg font-semibold'>{movie.title}</h2>
					{movie.originalTitle !== movie.title && (
						<p className='truncate text-sm text-muted-foreground italic'>{movie.originalTitle}</p>
					)}
				</hgroup>

				<ul aria-label='Genres' className='flex flex-wrap gap-1.5'>
					{movie.genres.map(genre => (
						<li key={genre}>
							<Badge variant='secondary' className='border-primary/20 bg-primary/10 text-primary'>
								{getGenreTitle(genre)}
							</Badge>
						</li>
					))}
				</ul>

				<p className='flex items-center gap-3 text-sm text-muted-foreground'>
					<span className='flex items-center gap-1 rounded-full bg-tertiary px-2 py-0.5 text-xs font-bold text-tertiary-foreground'>
						<Star aria-hidden='true' className='size-3 fill-current' />
						<span className='sr-only'>Rating:</span>
						{movie.voteAverage.toFixed(1)}
					</span>
					<time dateTime={releaseDate.toISOString()}>{releaseDate.getFullYear()}</time>
				</p>
			</section>
		</Card>
	);
};
