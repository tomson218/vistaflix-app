import { useState } from 'react';
import { Link } from 'react-router';
import { Ticket } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { seatPickerPath } from '@/shared/constants/routes';

type BookTicketLinkProps = {
	movieScreeningId: number;
	// ISO date-time of the screening's start.
	screeningDateTime: string;
};

// The main call to action of a screening: go on to pick seats. A screening that has started can't be booked.
export const BookTicketLink = ({ movieScreeningId, screeningDateTime }: BookTicketLinkProps) => {
	const [openedAt] = useState(() => Date.now());
	const hasStarted = new Date(screeningDateTime).getTime() <= openedAt;

	return (
		<footer className='flex flex-col gap-4 pt-4 sm:flex-row'>
			{hasStarted ? (
				<p className='text-sm text-muted-foreground'>
					This screening has already started, so tickets are no longer sold.
				</p>
			) : (
				<Link
					to={seatPickerPath(movieScreeningId)}
					className={buttonVariants({
						size: 'lg',
						className: 'w-full gap-2 px-8 text-base shadow-md sm:w-auto',
					})}>
					<Ticket aria-hidden='true' className='size-5' />
					Buy or Book a Ticket
				</Link>
			)}
		</footer>
	);
};
