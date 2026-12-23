import { Button } from '@/components/ui/button';
import { formatPrice } from '@/shared/utils/formatPrice';
import { CONTINUE_TO_SUMMARY_LABEL } from '@/features/booking/constants/bookingText';

// The bar pinned to the bottom of the seat picker: what's selected, the total and the next step.
export const SeatSelectionBar = ({
	seats,
	total,
	onContinue,
}: {
	seats: string[];
	// Price of all selected seats, in grosze.
	total: number;
	onContinue: () => void;
}) => {
	const hasSeats = seats.length > 0;
	const isSingleSeat = seats.length === 1;

	return (
		<footer className='sticky bottom-0 border-t border-border bg-background'>
			<section
				aria-label='Your selection'
				className='container mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-4 gap-y-3 px-4 py-3 sm:py-4'>
				<p aria-live='polite' className='text-sm'>
					{hasSeats ? (
						<>
							<span className='font-semibold'>
								{seats.length} {isSingleSeat ? 'seat' : 'seats'}:
							</span>{' '}
							{seats.join(', ')}
							<span className='mx-2 text-muted-foreground'>·</span>
							<span className='font-semibold'>{formatPrice(total)}</span>
						</>
					) : (
						<span className='text-muted-foreground'>Select at least one seat.</span>
					)}
				</p>
				{/* Fills the row on phones, also when a long seat list pushes it to a second line. */}
				<Button size='lg' disabled={!hasSeats} onClick={onContinue} className='grow sm:grow-0'>
					{CONTINUE_TO_SUMMARY_LABEL}
				</Button>
			</section>
		</footer>
	);
};
