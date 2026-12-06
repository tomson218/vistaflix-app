import { SeatRow } from '@/features/booking/components/SeatMap/SeatRow';
import { SEAT_ROWS } from '@/features/booking/seatLayout';
import { cn } from '@/lib/utils';

type SeatRowsProps = {
	takenSeats: ReadonlySet<string>;
	selectedSeats: ReadonlySet<string>;
	// True when the order limit is reached: free seats can't be added, selected ones can still be removed.
	isSelectionFull: boolean;
	onToggleSeat: (seat: string) => void;
};

// The row letter, drawn on both sides of a row (the right one only from sm up).
const RowLabel = ({ row, className }: { row: string; className?: string }) => (
	<span
		aria-hidden='true'
		className={cn('w-4 text-center font-mono text-xs font-semibold text-muted-foreground md:text-sm', className)}>
		{row}
	</span>
);

// Every row of the hall, front to back.
export const SeatRows = ({ takenSeats, selectedSeats, isSelectionFull, onToggleSeat }: SeatRowsProps) => (
	<ol aria-label='Rows' className='grid justify-items-center gap-2 overflow-x-auto pb-2 md:gap-2.5 lg:gap-3'>
		{SEAT_ROWS.map(row => (
			<li key={row} className='flex items-center gap-2 sm:gap-3 lg:gap-4'>
				<RowLabel row={row} />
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
