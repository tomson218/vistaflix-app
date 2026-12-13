import { BookingStepHeading } from '@/features/booking/components/BookingStepHeading/BookingStepHeading';
import { ScreeningInfo } from '@/features/booking/components/ScreeningInfo/ScreeningInfo';
import type { MovieScreening } from '@/features/movieScreenings/types/MovieScreening';

// The step label, the screening name and its date, time, hall and price.
export const OrderSummaryHeader = ({ screening }: { screening: MovieScreening }) => (
	<header className='space-y-3'>
		<BookingStepHeading step='Step 2 of 2 · Order summary' title={screening.name} />
		<ScreeningInfo screening={screening} />
	</header>
);
