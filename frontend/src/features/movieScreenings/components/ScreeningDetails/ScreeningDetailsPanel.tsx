import { Separator } from '@base-ui/react';
import type { Movie } from '@/features/movies/types/Movie';
import { MovieHeader } from '@/features/movies/components/MovieHeader/MovieHeader';
import { MoviePlot } from '@/features/movies/components/MoviePlot/MoviePlot';
import { MoviePoster } from '@/features/movies/components/MoviePoster/MoviePoster';
import type { MovieScreening } from '@/features/movieScreenings/types/MovieScreening';
import { BookTicketLink } from '@/features/movieScreenings/components/BookTicketLink/BookTicketLink';
import { ScreeningInfo } from '@/features/booking/components/ScreeningInfo/ScreeningInfo';
import { ScreeningDescription } from '@/features/movieScreenings/components/ScreeningDescription/ScreeningDescription';
import { getImageUrl } from '@/shared/utils/getImageUrl';

// The hero: the movie's blurred backdrop behind its poster, details and the booking link.
// On phones the poster is a thumbnail beside the title, so when, where and how much fit on the first screen.
// The gradient over the backdrop is the section's ::after pseudo-element.
export const ScreeningDetailsPanel = ({ movieScreening, movie }: { movieScreening: MovieScreening; movie: Movie }) => {
	const title = movie.title || movieScreening.name;

	return (
		<section className='relative w-full bg-secondary overflow-clip border-b border-border/40 after:absolute after:inset-0 after:bg-linear-to-t after:from-background after:via-background/85 after:to-background/50'>
			<img
				src={getImageUrl(movie.backdropPath)}
				alt=''
				aria-hidden='true'
				className='absolute inset-0 h-full w-full object-cover opacity-25 blur-md scale-105'
			/>

			<article className='container relative z-10 mx-auto max-w-6xl px-4 py-6 md:py-12 grid grid-cols-[7rem_1fr] md:grid-cols-3 gap-x-4 gap-y-5 md:gap-8 items-start'>
				<MoviePoster posterPath={movie.posterPath} title={title} isAdult={movie.adult} />

				{/* On phones its parts are laid out in the grid above: the header beside the poster, the rest below. */}
				<section className='contents *:not-first:col-span-2 md:col-span-2 md:block md:space-y-6'>
					<MovieHeader movie={movie} fallbackTitle={movieScreening.name} />
					<Separator />
					<ScreeningInfo screening={movieScreening} />
					<ScreeningDescription description={movieScreening.description} fallback={movie.overview} />
					<MoviePlot overview={movie.overview} screeningDescription={movieScreening.description} />
					<BookTicketLink
						movieScreeningId={movieScreening.id}
						screeningDateTime={movieScreening.screeningDateTime}
					/>
				</section>
			</article>
		</section>
	);
};
