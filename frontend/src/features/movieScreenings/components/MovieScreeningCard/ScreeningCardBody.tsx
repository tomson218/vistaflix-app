import { ArrowUpRight, MapPin } from 'lucide-react';
import type { MovieScreening } from '@/features/movieScreenings/types/MovieScreening';
import { formatPrice } from '@/shared/utils/formatPrice';

type ScreeningCardBodyProps = Pick<MovieScreening, 'name' | 'description' | 'cinemaHall' | 'ticketPrice'>;

// The main part of a screening card: name, a short description, then the hall and price.
export const ScreeningCardBody = ({ name, description, cinemaHall, ticketPrice }: ScreeningCardBodyProps) => (
	<article className='flex min-w-0 flex-1 flex-col gap-2 p-4'>
		<header className='flex items-start justify-between gap-2'>
			<h3 className='line-clamp-1 text-lg font-bold tracking-tight'>{name}</h3>
			{/* Nudges up-right when the card is hovered. */}
			<ArrowUpRight
				aria-hidden='true'
				className='size-5 shrink-0 text-muted-foreground transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary'
			/>
		</header>

		<p className='line-clamp-2 text-sm text-secondary-foreground/90'>{description}</p>

		<footer className='mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 font-mono text-xs text-secondary-foreground'>
			<span className='flex items-center gap-1'>
				<MapPin aria-hidden='true' className='size-3.5' />
				<span className='sr-only'>Hall:</span>
				{cinemaHall}
			</span>
			<span>
				<span className='sr-only'>Ticket price:</span>
				{formatPrice(ticketPrice)}
			</span>
		</footer>
	</article>
);
