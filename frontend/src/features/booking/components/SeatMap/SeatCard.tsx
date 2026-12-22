import type { VariantProps } from 'class-variance-authority';
import { Button, type buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import type { SeatStatus } from '@/features/booking/types/Seat';
import { seatButtonLabel } from '@/features/booking/constants/bookingText';

type ButtonVariant = NonNullable<VariantProps<typeof buttonVariants>['variant']>;

// Each status uses a Button variant, plus a few classes to keep the seat colours.
const statusStyles: Record<SeatStatus, { variant: ButtonVariant; className?: string }> = {
	available: {
		variant: 'outline',
		className: 'bg-secondary text-foreground hover:border-primary hover:bg-secondary',
	},
	selected: { variant: 'default', className: 'hover:bg-primary/90' },
	// A taken seat is a disabled button, so its colours go on the disabled: state.
	taken: {
		variant: 'secondary',
		className: 'disabled:border-transparent disabled:bg-seat-taken disabled:text-seat-taken-foreground',
	},
};

// One seat in the hall: a toggle button shaped like a seat back.
export const SeatCard = ({
	row,
	seatNumber,
	status,
	disabled = false,
	onToggle,
}: {
	row: string;
	seatNumber: number;
	status: SeatStatus;
	// An available seat is also disabled when the order already has the maximum number of seats.
	disabled?: boolean;
	onToggle: () => void;
}) => {
	const { variant, className } = statusStyles[status];
	const isTaken = status === 'taken';
	const isSelected = status === 'selected';
	// A free seat is also disabled once the order is full.
	const isSeatDisabled = disabled || isTaken;
	const seatAriaLabel = seatButtonLabel(row, seatNumber, isTaken);

	return (
		<Button
			type='button'
			variant={variant}
			size='icon'
			aria-label={seatAriaLabel}
			aria-pressed={isSelected}
			disabled={isSeatDisabled}
			onClick={onToggle}
			className={cn(
				// Pointer on seats you can click; taken seats (and free ones once the order is full) show "not allowed".
				// The Button turns off pointer events when disabled, so they are switched back on for the cursor.
				'cursor-pointer disabled:pointer-events-auto disabled:cursor-not-allowed',
				// On phones a seat fills its share of the row's width and is taller than wide, so it's easier to tap.
				'h-10 w-full rounded-t-md rounded-b-sm px-0 font-mono text-xs font-semibold sm:size-8 sm:rounded-t-lg md:size-10 md:text-sm lg:size-12 lg:rounded-t-xl',
				className,
			)}>
			{seatNumber}
		</Button>
	);
};
