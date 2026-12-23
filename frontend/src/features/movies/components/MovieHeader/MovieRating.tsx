import { Star } from 'lucide-react';
import type { Movie } from '@/features/movies/types/Movie';

// The average rating out of 10 ("★ 8.0 / 10"), with the number of votes when there are any.
export const MovieRating = ({
	voteAverage,
	voteCount,
}: {
	voteAverage: Movie['voteAverage'];
	voteCount: Movie['voteCount'];
}) => {
	const hasVotes = voteCount > 0;

	return (
		<p className='flex flex-wrap items-center gap-x-3 gap-y-1 pt-1'>
			<span className='flex shrink-0 items-center gap-1.5 rounded-full bg-tertiary px-3 py-1 text-sm font-bold text-tertiary-foreground'>
				<Star aria-hidden='true' className='size-4 fill-current' />
				<span>{voteAverage.toFixed(1)}</span>
				<span className='text-xs font-normal text-tertiary-foreground/70'>/ 10</span>
			</span>
			{hasVotes && (
				<span className='text-xs text-muted-foreground'>({voteCount.toLocaleString('en')} votes)</span>
			)}
		</p>
	);
};
