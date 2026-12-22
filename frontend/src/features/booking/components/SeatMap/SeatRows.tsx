import { RowLabel } from '@/features/booking/components/SeatMap/RowLabel';
import { SeatRow } from '@/features/booking/components/SeatMap/SeatRow';
import { SEAT_ROWS } from '@/features/booking/seatLayout';

// Every row of the hall, front to back.
export const SeatRows = ({
	takenSeats,
	selectedSeats,
	isSelectionFull,
	onToggleSeat,
}: {
	takenSeats: ReadonlySet<string>;
	selectedSeats: ReadonlySet<string>;
	// True when the order limit is reached: free seats can't be added, selected ones can still be removed.
	isSelectionFull: boolean;
	onToggleSeat: (seat: string) => void;
}) => (
	<ol
		aria-label='Rows'
		className='-mx-2 grid gap-1 pb-2 sm:mx-0 sm:justify-items-center sm:gap-2 md:gap-2.5 lg:gap-3'>
		{SEAT_ROWS.map(row => (
			<li key={row} className='flex items-center gap-2 sm:gap-3 lg:gap-4'>
				<RowLabel row={row} className='hidden sm:inline' />
				<SeatRow
					row={row}
					takenSeats={takenSeats}
					selectedSeats={selectedSeats}
					isSelectionFull={isSelectionFull}
					onToggleSeat={onToggleSeat}
				/>
				<RowLabel row={row} className='hidden sm:inline' />
			</li>
		))}
	</ol>
);
