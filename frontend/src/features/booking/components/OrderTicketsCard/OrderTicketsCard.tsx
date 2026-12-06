import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { CheckoutButton } from '@/features/booking/components/CheckoutButton/CheckoutButton';
import { OrderTicketRow } from '@/features/booking/components/OrderTicketsCard/OrderTicketRow';
import { formatPrice } from '@/shared/utils/formatPrice';
import type { MovieScreening } from '@/features/movieScreenings/types/MovieScreening';

// The tickets in the order with their prices and the total, and the payment button.
export const OrderTicketsCard = ({
	screeningId,
	seats,
	takenSeats,
	ticketPrice,
}: {
	screeningId: MovieScreening['id'];
	seats: string[];
	takenSeats: ReadonlySet<string>;
	// Price of one ticket, in grosze.
	ticketPrice: MovieScreening['ticketPrice'];
}) => {
	const total = seats.length * ticketPrice;
	const hasTakenSeats = seats.some(seat => takenSeats.has(seat));

	return (
		<Card>
			<CardHeader>
				<CardTitle>
					<h2 className='text-lg font-semibold'>Your tickets</h2>
				</CardTitle>
			</CardHeader>
			<CardContent>
				<table className='w-full text-sm'>
					<caption className='sr-only'>Tickets in this order</caption>
					<thead>
						<tr className='border-b border-border text-left text-muted-foreground'>
							<th scope='col' className='pb-2 font-medium'>
								Seat
							</th>
							<th scope='col' className='pb-2 text-right font-medium'>
								Price
							</th>
						</tr>
					</thead>
					<tbody>
						{seats.map(seat => (
							<OrderTicketRow
								key={seat}
								seat={seat}
								isTaken={takenSeats.has(seat)}
								ticketPrice={ticketPrice}
							/>
						))}
					</tbody>
					<tfoot>
						<tr>
							<th scope='row' className='pt-4 text-left text-base'>
								Total
							</th>
							<td className='pt-4 text-right text-base font-bold tabular-nums'>{formatPrice(total)}</td>
						</tr>
					</tfoot>
				</table>
			</CardContent>
			<CardFooter className='flex-col items-stretch gap-3'>
				<CheckoutButton screeningId={screeningId} seats={seats} total={total} disabled={hasTakenSeats} />
			</CardFooter>
		</Card>
	);
};
