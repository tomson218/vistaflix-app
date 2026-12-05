import { SeatCard } from '@/features/booking/components/SeatCard/SeatCard';
import type { SeatStatus } from '@/features/booking/types/Seat';
import { range } from '@/shared/utils/range';
import { AISLE_AFTER_SEAT, SEAT_ROWS, SEATS_PER_ROW, seatLabel } from '@/features/booking/seatLayout';

type SeatMapProps = {
	takenSeats: ReadonlySet<string>;
	selectedSeats: ReadonlySet<string>;
	// True when the order limit is reached: free seats can't be added, selected ones can still be removed.
	isSelectionFull: boolean;
	onToggleSeat: (seat: string) => void;
};

// Seats are numbered from 1.
const SEAT_NUMBERS = range(SEATS_PER_ROW).map(index => index + 1);

const getSeatStatus = (
	seat: string,
	takenSeats: ReadonlySet<string>,
	selectedSeats: ReadonlySet<string>,
): SeatStatus => {
	if (takenSeats.has(seat)) return 'taken';
	return selectedSeats.has(seat) ? 'selected' : 'available';
};

export const SeatMap = ({ takenSeats, selectedSeats, isSelectionFull, onToggleSeat }: SeatMapProps) => {
	return (
		<section aria-labelledby='seat-map-heading' className='grid gap-6'>
			<h2 id='seat-map-heading' className='sr-only'>
				Seat map
			</h2>

			{/* The screen, drawn as a curved line above the first row. */}
			{/* The screen: a lit, glowing curve above the first row. */}
			<p
				aria-hidden='true'
				className='relative mx-auto w-3/4 rounded-[50%] border-t-4 border-primary pt-3 text-center font-mono text-xs tracking-[0.4em] text-muted-foreground uppercase shadow-[0_-8px_30px_-6px] shadow-primary/50'>
				Screen
			</p>

			<ol aria-label='Rows' className='grid justify-items-center gap-2 overflow-x-auto pb-2 md:gap-2.5 lg:gap-3'>
				{SEAT_ROWS.map(row => (
					<li key={row} className='flex items-center gap-2 sm:gap-3 lg:gap-4'>
						<span
							aria-hidden='true'
							className='w-4 text-center font-mono text-xs font-semibold text-muted-foreground md:text-sm'>
							{row}
						</span>
						<ul aria-label={`Row ${row}`} className='flex gap-1 sm:gap-1.5 md:gap-2'>
							{SEAT_NUMBERS.map(seatNumber => {
								const seat = seatLabel(row, seatNumber);
								const status = getSeatStatus(seat, takenSeats, selectedSeats);

								return (
									<li
										key={seat}
										className={
											seatNumber === AISLE_AFTER_SEAT + 1 ? 'ml-3 sm:ml-5 lg:ml-8' : undefined
										}>
										<SeatCard
											row={row}
											seatNumber={seatNumber}
											status={status}
											disabled={status === 'available' && isSelectionFull}
											onToggle={() => onToggleSeat(seat)}
										/>
									</li>
								);
							})}
						</ul>
						<span
							aria-hidden='true'
							className='hidden w-4 text-center font-mono text-xs font-semibold text-muted-foreground sm:inline md:text-sm'>
							{row}
						</span>
					</li>
				))}
			</ol>

			<ul aria-label='Legend' className='flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-foreground'>
				<li className='flex items-center gap-2'>
					<span
						aria-hidden='true'
						className='size-4 rounded-t-md rounded-b-sm border border-border bg-secondary'
					/>
					Available
				</li>
				<li className='flex items-center gap-2'>
					<span aria-hidden='true' className='size-4 rounded-t-md rounded-b-sm bg-primary' />
					Selected
				</li>
				<li className='flex items-center gap-2'>
					<span aria-hidden='true' className='size-4 rounded-t-md rounded-b-sm bg-seat-taken' />
					Taken
				</li>
			</ul>
		</section>
	);
};
