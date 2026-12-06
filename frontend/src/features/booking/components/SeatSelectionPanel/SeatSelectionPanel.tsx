import { BookingStepHeading } from '@/features/booking/components/BookingStepHeading/BookingStepHeading';
import { ScreeningInfo } from '@/features/booking/components/ScreeningInfo/ScreeningInfo';
import { SeatMap } from '@/features/booking/components/SeatMap/SeatMap';
import { MAX_SEATS_PER_ORDER } from '@/features/booking/seatLayout';
import type { MovieScreening } from '@/features/movieScreenings/types/MovieScreening';
import { BackLink } from '@/shared/components/BackLink';
import { screeningDetailsPath } from '@/shared/constants/routes';

type SeatSelectionPanelProps = {
	screening: MovieScreening;
	takenSeats: ReadonlySet<string>;
	selectedSeats: ReadonlySet<string>;
	isSelectionFull: boolean;
	onToggleSeat: (seat: string) => void;
};

// Step 1 of booking: the screening at the top, the seat map below, and a note once the order limit is reached.
export const SeatSelectionPanel = ({
	screening,
	takenSeats,
	selectedSeats,
	isSelectionFull,
	onToggleSeat,
}: SeatSelectionPanelProps) => (
	<article className='container mx-auto max-w-5xl flex-1 space-y-8 px-4 py-6'>
		<BackLink to={screeningDetailsPath(screening.id)} label='Back to screening' />

		<header className='space-y-3'>
			<BookingStepHeading step='Step 1 of 2 · Choose your seats' title={screening.name} />
			<ScreeningInfo screening={screening} />
		</header>

		<SeatMap
			takenSeats={takenSeats}
			selectedSeats={selectedSeats}
			isSelectionFull={isSelectionFull}
			onToggleSeat={onToggleSeat}
		/>

		{isSelectionFull && (
			<p role='status' className='text-center text-sm text-muted-foreground'>
				You can book up to {MAX_SEATS_PER_ORDER} seats in one order.
			</p>
		)}
	</article>
);
