import { ArrowLeft, TriangleAlert } from 'lucide-react';
import { Link, Navigate, useParams, useSearchParams } from 'react-router';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { PageError } from '@/shared/components/PageError';
import { PageLoading } from '@/shared/components/PageLoading';
import { ScreeningInfo } from '@/features/booking/components/ScreeningInfo';
import { SEATS_SEARCH_PARAM, parseSeatsParam, toSeatsParam } from '@/features/booking/seatLayout';
import { screeningIdParamSchema } from '@/features/booking/schemas/bookingSchema';
import { MovieCard } from '@/features/movies/components/MovieCard/MovieCard';
import { useGetMovieByIdQuery } from '@/features/movies/api/queries/useGetMovieByIdQuery';
import { useGetMovieScreeningByIdQuery } from '@/features/movieScreenings/api/queries/useGetMovieScreeningByIdQuery';
import { useGetMovieScreeningSeatsQuery } from '@/features/movieScreenings/api/queries/useGetMovieScreeningSeatsQuery';
import NotFound from '@/routes/NotFound';
import { formatPrice } from '@/shared/utils/formatPrice';

const seatName = (seat: string) => `Row ${seat.charAt(0)}, seat ${seat.slice(1)}`;

// The last step before buying tickets: review the screening, seats and total price.
const OrderSummary = () => {
	const { id } = useParams();
	const parsedId = screeningIdParamSchema.safeParse(id);
	const screeningId = parsedId.success ? parsedId.data : 0;

	const [searchParams] = useSearchParams();
	const seats = parseSeatsParam(searchParams.get(SEATS_SEARCH_PARAM));

	const screeningQuery = useGetMovieScreeningByIdQuery(screeningId);
	const seatsQuery = useGetMovieScreeningSeatsQuery(screeningId);
	const movieQuery = useGetMovieByIdQuery(screeningQuery.data?.movieId ?? 0);

	if (!parsedId.success) {
		return <NotFound />;
	}

	const seatPickerUrl = (selection: string[]) => {
		const params = new URLSearchParams({ [SEATS_SEARCH_PARAM]: toSeatsParam(selection) });
		return `/movie-screening-details/${screeningId}/seats?${params.toString()}`;
	};

	// Nothing to summarise without seats: go back to choosing them.
	if (seats.length === 0) {
		return <Navigate to={`/movie-screening-details/${screeningId}/seats`} replace />;
	}

	if (screeningQuery.isPending || seatsQuery.isPending) {
		return <PageLoading />;
	}

	if (screeningQuery.isError || seatsQuery.isError) {
		return <PageError message="We couldn't load your order. Please try again later." />;
	}

	const screening = screeningQuery.data;
	const takenSeats = new Set(seatsQuery.data.takenSeats);
	const unavailableSeats = seats.filter(seat => takenSeats.has(seat));
	const availableSeats = seats.filter(seat => !takenSeats.has(seat));
	const total = seats.length * screening.ticketPrice;

	return (
		<main className='container mx-auto max-w-3xl space-y-8 px-4 py-6'>
			<nav>
				<Link to={seatPickerUrl(seats)} className={buttonVariants({ variant: 'ghost', size: 'sm' })}>
					<ArrowLeft aria-hidden='true' /> Change seats
				</Link>
			</nav>

			<header className='space-y-3'>
				<hgroup>
					<p className='font-mono text-xs tracking-[0.2em] text-primary uppercase'>
						Step 2 of 2 · Order summary
					</p>
					<h1 className='text-3xl font-bold tracking-tight'>{screening.name}</h1>
				</hgroup>
				<ScreeningInfo screening={screening} />
			</header>

			{movieQuery.data && <MovieCard movie={movieQuery.data} />}

			{unavailableSeats.length > 0 && (
				<section
					role='alert'
					className='flex items-start gap-3 rounded-xl border border-destructive/40 bg-destructive/5 p-4 text-sm'>
					<TriangleAlert aria-hidden='true' className='mt-0.5 size-4 shrink-0 text-destructive' />
					<p>
						<strong>{unavailableSeats.join(', ')}</strong> {unavailableSeats.length === 1 ? 'was' : 'were'}{' '}
						booked by someone else in the meantime.{' '}
						<Link to={seatPickerUrl(availableSeats)} className='font-medium text-primary underline'>
							Choose other seats
						</Link>
					</p>
				</section>
			)}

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
								<tr key={seat} className='border-b border-border/60'>
									<td className='py-3'>
										{seatName(seat)}
										{takenSeats.has(seat) && (
											<span className='ml-2 text-xs font-medium text-destructive'>
												No longer available
											</span>
										)}
									</td>
									<td className='py-3 text-right tabular-nums'>
										{formatPrice(screening.ticketPrice)}
									</td>
								</tr>
							))}
						</tbody>
						<tfoot>
							<tr>
								<th scope='row' className='pt-4 text-left text-base'>
									Total
								</th>
								<td className='pt-4 text-right text-base font-bold tabular-nums'>
									{formatPrice(total)}
								</td>
							</tr>
						</tfoot>
					</table>
				</CardContent>
				<CardFooter className='flex-col items-stretch gap-3'>
					{/* Buying tickets is the next step and isn't built yet. */}
					<Button size='lg' disabled aria-describedby='payment-note'>
						Proceed to payment
					</Button>
					<p id='payment-note' className='text-center text-xs text-muted-foreground'>
						Payment isn&apos;t available yet. Your seats are not reserved until you pay.
					</p>
				</CardFooter>
			</Card>
		</main>
	);
};

export default OrderSummary;
