import { Link } from 'react-router';
import { Ticket } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';

type BookTicketLinkProps = {
	movieScreeningId: number;
};

// The main call to action of a screening: go on to pick seats.
export const BookTicketLink = ({ movieScreeningId }: BookTicketLinkProps) => (
	<footer className='flex flex-col gap-4 pt-4 sm:flex-row'>
		<Link
			to={`/movie-screening-details/${movieScreeningId}/seats`}
			className={buttonVariants({ size: 'lg', className: 'w-full gap-2 px-8 text-base shadow-md sm:w-auto' })}>
			<Ticket aria-hidden='true' className='size-5' />
			Buy or Book a Ticket
		</Link>
	</footer>
);
