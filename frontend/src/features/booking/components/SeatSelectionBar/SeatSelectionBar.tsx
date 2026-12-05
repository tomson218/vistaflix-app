import { Button } from '@/components/ui/button';
import { formatPrice } from '@/shared/utils/formatPrice';

type SeatSelectionBarProps = {
	seats: string[];
	// Price of all selected seats, in grosze.
	total: number;
	onContinue: () => void;
};

// The bar pinned to the bottom of the seat picker: what's selected, the total and the next step.
export const SeatSelectionBar = ({ seats, total, onContinue }: SeatSelectionBarProps) => {
	const hasNoSeats = seats.length === 0;
	const isSingleSeat = seats.length === 1;

	return (
		<footer className='sticky bottom-0 border-t border-border bg-background/95 backdrop-blur'>
			<section
				aria-label='Your selection'
				className='container mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-4 py-4'>
				<p aria-live='polite' className='text-sm'>
					{hasNoSeats ? (
						<span className='text-muted-foreground'>Select at least one seat.</span>
					) : (
						<>
							<span className='font-semibold'>
								{seats.length} {isSingleSeat ? 'seat' : 'seats'}:
							</span>{' '}
							{seats.join(', ')}
							<span className='mx-2 text-muted-foreground'>·</span>
							<span className='font-semibold'>{formatPrice(total)}</span>
						</>
					)}
				</p>
				<Button size='lg' disabled={hasNoSeats} onClick={onContinue}>
					Continue to summary
				</Button>
			</section>
		</footer>
	);
};
