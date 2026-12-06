import type { MovieScreening } from '@/features/movieScreenings/types/MovieScreening';
import { MovieScreeningCard } from '@/features/movieScreenings/components/MovieScreeningCard/MovieScreeningCard';

type ScreeningGridProps = {
	screenings: MovieScreening[];
	// True while the next page loads; the old cards stay, dimmed.
	isUpdating: boolean;
};

export const ScreeningGrid = ({ screenings, isUpdating }: ScreeningGridProps) => (
	<ul
		aria-busy={isUpdating}
		className='grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 transition-opacity aria-busy:opacity-60'>
		{screenings.map(screening => (
			<li key={screening.id} className='flex'>
				<MovieScreeningCard movieScreening={screening} />
			</li>
		))}
	</ul>
);
