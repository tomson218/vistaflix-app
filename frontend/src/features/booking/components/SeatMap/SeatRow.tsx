import { SeatCard } from '@/features/booking/components/SeatMap/SeatCard';
import type { SeatStatus } from '@/features/booking/types/Seat';
import { AISLE_AFTER_SEAT, SEATS_PER_ROW, seatLabel } from '@/features/booking/seatLayout';
import { range } from '@/shared/utils/range';

type SeatRowProps = {
	row: string;
	takenSeats: ReadonlySet<string>;
	selectedSeats: ReadonlySet<string>;
	// True when the order limit is reached: free seats can't be added, selected ones can still be removed.
	isSelectionFull: boolean;
	onToggleSeat: (seat: string) => void;
};

// Seats are numbered from 1.
const SEAT_NUMBERS = range(SEATS_PER_ROW).map(index => index + 1);
const FIRST_SEAT_AFTER_AISLE = AISLE_AFTER_SEAT + 1;

const getSeatStatus = (
	seat: string,
	takenSeats: ReadonlySet<string>,
	selectedSeats: ReadonlySet<string>,
): SeatStatus => {
	const isTaken = takenSeats.has(seat);
	const isSelected = selectedSeats.has(seat);

	if (isTaken) return 'taken';
	return isSelected ? 'selected' : 'available';
};

// The seats of one row, with a walkway after AISLE_AFTER_SEAT.
export const SeatRow = ({ row, takenSeats, selectedSeats, isSelectionFull, onToggleSeat }: SeatRowProps) => (
	<ul aria-label={`Row ${row}`} className='flex gap-1 sm:gap-1.5 md:gap-2'>
		{SEAT_NUMBERS.map(seatNumber => {
			const seat = seatLabel(row, seatNumber);
			const status = getSeatStatus(seat, takenSeats, selectedSeats);
			const isFirstSeatAfterAisle = seatNumber === FIRST_SEAT_AFTER_AISLE;
			const isAvailable = status === 'available';
			const isOutOfReach = isAvailable && isSelectionFull;

			return (
				<li key={seat} className={isFirstSeatAfterAisle ? 'ml-3 sm:ml-5 lg:ml-8' : undefined}>
					<SeatCard
						row={row}
						seatNumber={seatNumber}
						status={status}
						disabled={isOutOfReach}
						onToggle={() => onToggleSeat(seat)}
					/>
				</li>
			);
		})}
	</ul>
);
