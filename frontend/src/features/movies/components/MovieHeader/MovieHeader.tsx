import { Globe, Star } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import type { Movie } from '@/features/movies/types/Movie';
import { getGenreTitle } from '@/shared/utils/genres';

type MovieHeaderProps = {
	// Undefined while the movie hasn't loaded; the header then shows only the fallback title.
	movie?: Movie;
	fallbackTitle: string;
};

// Genres and language, the title (plus the original one when it differs) and the rating.
export const MovieHeader = ({ movie, fallbackTitle }: MovieHeaderProps) => {
	const title = movie?.title || fallbackTitle;
	const hasOriginalTitle = Boolean(movie?.originalTitle);
	const isOriginalTitleDifferent = movie?.originalTitle !== movie?.title;
	const hasRating = movie?.voteAverage !== undefined;
	const hasVotes = (movie?.voteCount ?? 0) > 0;

	return (
		<header className='space-y-3'>
			{/* Genres and the original language */}
			<ul className='flex flex-wrap items-center gap-2'>
				{movie?.genres.map(genre => (
					<li key={genre}>
						<Badge variant='secondary' className='border-border bg-secondary text-secondary-foreground'>
							{getGenreTitle(genre)}
						</Badge>
					</li>
				))}
				{movie?.originalLanguage && (
					<li>
						<Badge variant='outline' className='flex items-center gap-1 text-xs uppercase'>
							<Globe aria-hidden='true' className='size-3' />
							{movie.originalLanguage}
						</Badge>
					</li>
				)}
			</ul>

			<h1 className='text-4xl font-extrabold tracking-tight text-foreground md:text-6xl'>{title}</h1>

			{hasOriginalTitle && isOriginalTitleDifferent && (
				<p className='text-sm text-muted-foreground italic'>Original title: {movie?.originalTitle}</p>
			)}

			{hasRating && (
				<p className='flex items-center gap-3 pt-1'>
					<span className='flex items-center gap-1.5 rounded-full bg-tertiary px-3 py-1 text-sm font-bold text-tertiary-foreground'>
						<Star aria-hidden='true' className='size-4 fill-current' />
						<span>{movie?.voteAverage.toFixed(1)}</span>
						<span className='text-xs font-normal text-tertiary-foreground/70'>/ 10</span>
					</span>
					{hasVotes && (
						<span className='text-xs text-muted-foreground'>
							({movie?.voteCount.toLocaleString('en')} votes)
						</span>
					)}
				</p>
			)}
		</header>
	);
};
