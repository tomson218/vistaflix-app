import { formatPrice } from '@/shared/utils/formatPrice';

type OrderTicketRowProps = {
	seat: string;
	// Someone else booked this seat after it was picked.
	isTaken: boolean;
	// In grosze.
	ticketPrice: number;
};

// "D6" -> "Row D, seat 6".
const seatName = (seat: string) => `Row ${seat.charAt(0)}, seat ${seat.slice(1)}`;

// One ticket of the order: the seat (flagged when it's gone) and its price.
export const OrderTicketRow = ({ seat, isTaken, ticketPrice }: OrderTicketRowProps) => (
	<tr className='border-b border-border/60'>
		<td className='py-3'>
			{seatName(seat)}
			{isTaken && <span className='ml-2 text-xs font-medium text-destructive'>No longer available</span>}
		</td>
		<td className='py-3 text-right tabular-nums'>{formatPrice(ticketPrice)}</td>
	</tr>
);
