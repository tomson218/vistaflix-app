import { Link } from 'react-router';
import { TriangleAlert } from 'lucide-react';

type UnavailableSeatsAlertProps = {
	// Seats from the order that someone else booked in the meantime.
	unavailableSeats: string[];
	// The seat picker with only the still-free seats selected.
	chooseOtherSeatsUrl: string;
};

// Warns that some of the picked seats are gone and links back to the seat picker.
export const UnavailableSeatsAlert = ({ unavailableSeats, chooseOtherSeatsUrl }: UnavailableSeatsAlertProps) => {
	const hasUnavailableSeats = unavailableSeats.length > 0;
	const isSingleSeat = unavailableSeats.length === 1;

	if (!hasUnavailableSeats) return null;

	return (
		<section
			role='alert'
			className='flex items-start gap-3 rounded-xl border border-destructive/40 bg-destructive/5 p-4 text-sm'>
			<TriangleAlert aria-hidden='true' className='mt-0.5 size-4 shrink-0 text-destructive' />
			<p>
				<strong>{unavailableSeats.join(', ')}</strong> {isSingleSeat ? 'was' : 'were'} booked by someone else in
				the meantime.{' '}
				<Link to={chooseOtherSeatsUrl} className='font-medium text-primary underline'>
					Choose other seats
				</Link>
			</p>
		</section>
	);
};
