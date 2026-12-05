import { SeatLegend } from '@/features/booking/components/SeatMap/SeatLegend';
import { SeatRows } from '@/features/booking/components/SeatMap/SeatRows';

type SeatMapProps = {
	takenSeats: ReadonlySet<string>;
	selectedSeats: ReadonlySet<string>;
	// True when the order limit is reached: free seats can't be added, selected ones can still be removed.
	isSelectionFull: boolean;
	onToggleSeat: (seat: string) => void;
};

export const SeatMap = ({ takenSeats, selectedSeats, isSelectionFull, onToggleSeat }: SeatMapProps) => {
	return (
		<section aria-labelledby='seat-map-heading' className='grid gap-6'>
			<h2 id='seat-map-heading' className='sr-only'>
				Seat map
			</h2>

			{/* The screen: a lit, glowing curve above the first row. */}
			<p
				aria-hidden='true'
				className='relative mx-auto w-3/4 rounded-[50%] border-t-4 border-primary pt-3 text-center font-mono text-xs tracking-[0.4em] text-muted-foreground uppercase shadow-[0_-8px_30px_-6px] shadow-primary/50'>
				Screen
			</p>

			<SeatRows
				takenSeats={takenSeats}
				selectedSeats={selectedSeats}
				isSelectionFull={isSelectionFull}
				onToggleSeat={onToggleSeat}
			/>

			<SeatLegend />
		</section>
	);
};
