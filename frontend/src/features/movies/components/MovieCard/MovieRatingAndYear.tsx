import { Star } from 'lucide-react';
import type { Movie } from '@/features/movies/types/Movie';

// A small rating chip ("★ 8.0") followed by the release year.
export const MovieRatingAndYear = ({
	voteAverage,
	releaseDate,
}: {
	voteAverage: Movie['voteAverage'];
	releaseDate: Movie['releaseDate'];
}) => {
	const release = new Date(releaseDate);

	return (
		<p className='flex items-center gap-3 text-sm text-muted-foreground'>
			<span className='flex items-center gap-1 rounded-full bg-tertiary px-2 py-0.5 text-xs font-bold text-tertiary-foreground'>
				<Star aria-hidden='true' className='size-3 fill-current' />
				<span className='sr-only'>Rating:</span>
				{voteAverage.toFixed(1)}
			</span>
			<time dateTime={release.toISOString()}>{release.getFullYear()}</time>
		</p>
	);
};
