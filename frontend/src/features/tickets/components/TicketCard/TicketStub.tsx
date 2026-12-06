import { formatPrice } from '@/shared/utils/formatPrice';
import type { UserTicket } from '@/features/tickets/types/Ticket';

// "D6" -> row "D", seat "6".
const splitSeat = (seat: string) => ({ row: seat.charAt(0), number: seat.slice(1) });

// The tear-off stub with the seat and price, separated by a dashed "perforation" line.
export const TicketStub = ({
	seating,
	amount,
}: {
	// Seat label, e.g. "D6".
	seating: UserTicket['seating'];
	// Price paid, in grosze.
	amount: UserTicket['amount'];
}) => {
	const seat = splitSeat(seating);

	return (
		<dl className='flex w-28 shrink-0 flex-col items-center justify-center gap-1 border-l-2 border-dashed border-border bg-muted/40 p-3 text-center'>
			<dt className='sr-only'>Seat</dt>
			<dd className='font-mono text-3xl font-bold tracking-tight text-primary'>{seating}</dd>
			<dd className='text-xs whitespace-nowrap text-muted-foreground'>
				Row {seat.row}, seat {seat.number}
			</dd>
			<dt className='sr-only'>Price</dt>
			<dd className='text-xs font-medium'>{formatPrice(amount)}</dd>
		</dl>
	);
};
