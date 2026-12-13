import { Link } from 'react-router';
import { BOOK_TICKET_LABEL } from '@/features/booking/constants/bookingText';
import { Ticket } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { useMountTime } from '@/shared/hooks/useMountTime';
import { seatPickerPath } from '@/shared/constants/routes';
import type { MovieScreening } from '@/features/movieScreenings/types/MovieScreening';

// The main call to action of a screening: go on to pick seats. A screening that has started can't be booked.
export const BookTicketLink = ({
	movieScreeningId,
	screeningDateTime,
}: {
	movieScreeningId: MovieScreening['id'];
	// ISO date-time of the screening's start.
	screeningDateTime: MovieScreening['screeningDateTime'];
}) => {
	const openedAt = useMountTime();
	const hasStarted = new Date(screeningDateTime) <= openedAt;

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
					{BOOK_TICKET_LABEL}
				</Link>
			)}
		</footer>
	);
};
