import { Link } from 'react-router';
import { ArrowUpRight, MapPin } from 'lucide-react';
import type { MovieScreening } from '../../types/MovieScreening';
import { formatPrice } from '@/shared/utils/formatPrice';
import { formatShortDayMonth, formatShortWeekday, formatTime } from '@/shared/utils/formatDate';

// One showtime, drawn as a cinema ticket: the time on a stub, the screening on the body.
// The whole card is one link to the screening details.
export const MovieScreeningCard = ({ movieScreening }: { movieScreening: MovieScreening }) => {
	const screeningDate = new Date(movieScreening.screeningDateTime);
	const isoDateTime = screeningDate.toISOString();

	return (
		<Link
			to={`/movie-screening-details/${movieScreening.id}`}
			className='group relative flex w-full overflow-hidden rounded-xl border border-border bg-card text-card-foreground transition-colors duration-200 hover:border-primary/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring'>
			{/* Stub with the showtime */}
			<time
				dateTime={isoDateTime}
				className='flex w-32 shrink-0 flex-col items-center justify-center gap-1 border-r border-dashed border-border bg-secondary/60 px-3 py-5 text-center transition-colors group-hover:bg-primary group-hover:text-primary-foreground'>
				<span className='font-mono text-xl font-bold tracking-tight whitespace-nowrap'>
					{formatTime(screeningDate)}
				</span>
				<span className='font-mono text-xs tracking-widest uppercase'>
					{formatShortWeekday(screeningDate)} {formatShortDayMonth(screeningDate)}
				</span>
			</time>

			{/* The punched holes where the stub tears off (decorative) */}
			<span
				aria-hidden='true'
				className='absolute top-0 left-32 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-background'
			/>
			<span
				aria-hidden='true'
				className='absolute bottom-0 left-32 size-3 -translate-x-1/2 translate-y-1/2 rounded-full bg-background'
			/>

			{/* Ticket body */}
			<article className='flex min-w-0 flex-1 flex-col gap-2 p-4'>
				<header className='flex items-start justify-between gap-2'>
					<h3 className='line-clamp-1 text-lg font-bold tracking-tight'>{movieScreening.name}</h3>
					<ArrowUpRight
						aria-hidden='true'
						className='size-5 shrink-0 text-muted-foreground transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary'
					/>
				</header>
				<p className='line-clamp-2 text-sm text-secondary-foreground/90'>{movieScreening.description}</p>
				<footer className='mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 font-mono text-xs text-secondary-foreground'>
					<span className='flex items-center gap-1'>
						<MapPin aria-hidden='true' className='size-3.5' />
						<span className='sr-only'>Hall:</span>
						{movieScreening.cinemaHall}
					</span>
					<span>
						<span className='sr-only'>Ticket price:</span>
						{formatPrice(movieScreening.ticketPrice)}
					</span>
				</footer>
			</article>
		</Link>
	);
};
