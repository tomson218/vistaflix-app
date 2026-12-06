import type { Movie } from '@/features/movies/types/Movie';
import type { MovieScreening } from '@/features/movieScreenings/types/MovieScreening';
// The movie's plot, shown under the screening description when it adds something new.
export const MoviePlot = ({
	overview,
	screeningDescription,
}: {
	overview?: Movie['overview'];
	// The plot is skipped when the screening description already says the same.
	screeningDescription: MovieScreening['description'];
}) => {
	const hasOverview = Boolean(overview);
	const isRepeatingDescription = overview === screeningDescription;

	if (!hasOverview || isRepeatingDescription) return null;

	return (
		<section className='space-y-2 pt-2'>
			<h2 className='text-sm font-semibold text-foreground'>The film&apos;s plot</h2>
			<p className='text-sm leading-relaxed text-muted-foreground'>{overview}</p>
		</section>
	);
};
