import { ArrowLeft } from 'lucide-react';
import { useMemo } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router';
import { Button, buttonVariants } from '@/components/ui/button';
import { PageError } from '@/shared/components/PageError';
import { PageLoading } from '@/shared/components/PageLoading';
import { ScreeningInfo } from '@/features/booking/components/ScreeningInfo';
import { SeatMap } from '@/features/booking/components/SeatMap';
import {
	MAX_SEATS_PER_ORDER,
	SEATS_SEARCH_PARAM,
	parseSeatsParam,
	sortSeats,
	toSeatsParam,
} from '@/features/booking/seatLayout';
import { screeningIdParamSchema } from '@/features/booking/schemas/bookingSchema';
import { useGetMovieScreeningByIdQuery } from '@/features/movieScreenings/api/queries/useGetMovieScreeningByIdQuery';
import { useGetMovieScreeningSeatsQuery } from '@/features/movieScreenings/api/queries/useGetMovieScreeningSeatsQuery';
import NotFound from '@/routes/NotFound';
import { formatPrice } from '@/shared/utils/formatPrice';

const SeatPicker = () => {
	const { id } = useParams();
	const parsedId = screeningIdParamSchema.safeParse(id);
	const screeningId = parsedId.success ? parsedId.data : 0;

	const navigate = useNavigate();
	// The selection lives in the URL (?seats=D6,D7), so refresh, shared links and the
	// "Change seats" link on the order summary all show the same seats.
	const [searchParams, setSearchParams] = useSearchParams();
	const seatsParam = searchParams.get(SEATS_SEARCH_PARAM);
	const selectedSeats = useMemo(() => parseSeatsParam(seatsParam), [seatsParam]);

	const screeningQuery = useGetMovieScreeningByIdQuery(screeningId);
	const seatsQuery = useGetMovieScreeningSeatsQuery(screeningId);

	const takenSeats = useMemo(() => new Set(seatsQuery.data?.takenSeats), [seatsQuery.data]);
	// A seat chosen earlier may have been sold since; it no longer counts as selected.
	const availableSelection = useMemo(
		() => selectedSeats.filter(seat => !takenSeats.has(seat)),
		[selectedSeats, takenSeats],
	);
	const selectedSet = useMemo(() => new Set(availableSelection), [availableSelection]);

	if (!parsedId.success) {
		return <NotFound />;
	}

	if (screeningQuery.isPending || seatsQuery.isPending) {
		return <PageLoading />;
	}

	if (screeningQuery.isError || seatsQuery.isError) {
		return <PageError message="We couldn't load this screening's seats. Please try again later." />;
	}

	const screening = screeningQuery.data;
	const isSelectionFull = availableSelection.length >= MAX_SEATS_PER_ORDER;
	const total = availableSelection.length * screening.ticketPrice;

	const toggleSeat = (seat: string) => {
		const isSelected = selectedSeats.includes(seat);
		const nextSeats = isSelected
			? selectedSeats.filter(selected => selected !== seat)
			: sortSeats([...selectedSeats, seat]);

		setSearchParams(
			currentParams => {
				const nextParams = new URLSearchParams(currentParams);
				const hasNoSeats = nextSeats.length === 0;

				if (hasNoSeats) {
					nextParams.delete(SEATS_SEARCH_PARAM);
				} else {
					nextParams.set(SEATS_SEARCH_PARAM, toSeatsParam(nextSeats));
				}

				return nextParams;
			},
			// Replace instead of push: "Back" should leave the seat picker, not undo clicks one by one.
			{ replace: true },
		);
	};

	const goToSummary = () => {
		const params = new URLSearchParams({ [SEATS_SEARCH_PARAM]: toSeatsParam(availableSelection) });
		navigate(`/order-summary/${screeningId}?${params.toString()}`);
	};

	return (
		<main className='flex min-h-screen flex-col'>
			<article className='container mx-auto max-w-5xl flex-1 space-y-8 px-4 py-6'>
				<nav>
					<Link
						to={`/movie-screening-details/${screeningId}`}
						className={buttonVariants({ variant: 'ghost', size: 'sm' })}>
						<ArrowLeft aria-hidden='true' /> Back to screening
					</Link>
				</nav>

				<header className='space-y-3'>
					<hgroup>
						<p className='font-mono text-xs tracking-[0.2em] text-primary uppercase'>
							Step 1 of 2 · Choose your seats
						</p>
						<h1 className='text-3xl font-bold tracking-tight'>{screening.name}</h1>
					</hgroup>
					<ScreeningInfo screening={screening} />
				</header>

				<SeatMap
					takenSeats={takenSeats}
					selectedSeats={selectedSet}
					isSelectionFull={isSelectionFull}
					onToggleSeat={toggleSeat}
				/>

				{isSelectionFull && (
					<p role='status' className='text-center text-sm text-muted-foreground'>
						You can book up to {MAX_SEATS_PER_ORDER} seats in one order.
					</p>
				)}
			</article>

			{/* Stays visible while scrolling the seat map. */}
			<footer className='sticky bottom-0 border-t border-border bg-background/95 backdrop-blur'>
				<section
					aria-label='Your selection'
					className='container mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-4 py-4'>
					<p aria-live='polite' className='text-sm'>
						{availableSelection.length === 0 ? (
							<span className='text-muted-foreground'>Select at least one seat.</span>
						) : (
							<>
								<span className='font-semibold'>
									{availableSelection.length} {availableSelection.length === 1 ? 'seat' : 'seats'}:
								</span>{' '}
								{availableSelection.join(', ')}
								<span className='mx-2 text-muted-foreground'>·</span>
								<span className='font-semibold'>{formatPrice(total)}</span>
							</>
						)}
					</p>
					<Button size='lg' disabled={availableSelection.length === 0} onClick={goToSummary}>
						Continue to summary
					</Button>
				</section>
			</footer>
		</main>
	);
};

export default SeatPicker;
