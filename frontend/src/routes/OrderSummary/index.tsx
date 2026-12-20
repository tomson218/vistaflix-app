import { Navigate, useSearchParams } from 'react-router';
import { BackLink } from '@/shared/components/BackLink';
import { PageError } from '@/shared/components/PageError';
import { PageLoading } from '@/shared/components/PageLoading';
import { OrderSummaryHeader } from '@/features/booking/components/OrderSummaryHeader/OrderSummaryHeader';
import { OrderTicketsCard } from '@/features/booking/components/OrderTicketsCard/OrderTicketsCard';
import { UnavailableSeatsAlert } from '@/features/booking/components/UnavailableSeatsAlert/UnavailableSeatsAlert';
import { useScreeningIdParam } from '@/features/booking/hooks/useScreeningIdParam';
import { SEATS_SEARCH_PARAM, parseSeatsParam, toSeatsParam } from '@/features/booking/seatLayout';
import { MovieCard } from '@/features/movies/components/MovieCard/MovieCard';
import { useGetMovieScreeningByIdQuery } from '@/features/movieScreenings/api/queries/useGetMovieScreeningByIdQuery';
import { useGetMovieScreeningSeatsQuery } from '@/features/movieScreenings/api/queries/useGetMovieScreeningSeatsQuery';
import { useScreeningMovieQuery } from '@/features/movieScreenings/hooks/useScreeningMovieQuery';
import type { MovieScreening } from '@/features/movieScreenings/types/MovieScreening';
import NotFound from '@/routes/NotFound';
import { seatPickerPath } from '@/shared/constants/routes';

// The last step before buying tickets: review the screening, seats and total price.
const OrderSummary = () => {
	const { isValidScreeningId, screeningId } = useScreeningIdParam();

	const [searchParams] = useSearchParams();
	const seats = parseSeatsParam(searchParams.get(SEATS_SEARCH_PARAM));

	if (!isValidScreeningId) {
		return <NotFound />;
	}

	// Nothing to summarise without seats: go back to choosing them.
	const hasSeats = seats.length > 0;

	if (!hasSeats) {
		return <Navigate to={seatPickerPath(screeningId)} replace />;
	}

	return <OrderSummaryContent screeningId={screeningId} seats={seats} />;
};

// The screening, the movie and the chosen seats, once the screening and its taken seats have loaded.
const OrderSummaryContent = ({ screeningId, seats }: { screeningId: MovieScreening['id']; seats: string[] }) => {
	const screeningQuery = useGetMovieScreeningByIdQuery(screeningId);
	const seatsQuery = useGetMovieScreeningSeatsQuery(screeningId);
	const movieQuery = useScreeningMovieQuery(screeningQuery.data);

	const seatPickerUrl = (selection: string[]) => {
		const params = new URLSearchParams({ [SEATS_SEARCH_PARAM]: toSeatsParam(selection) });
		return `${seatPickerPath(screeningId)}?${params.toString()}`;
	};

	const isLoading = screeningQuery.isPending || seatsQuery.isPending;
	const hasFailed = screeningQuery.isError || seatsQuery.isError;

	if (isLoading) {
		return <PageLoading />;
	}

	if (hasFailed) {
		return <PageError message="We couldn't load your order. Please try again later." />;
	}

	const screening = screeningQuery.data;
	const takenSeats = new Set(seatsQuery.data.takenSeats);
	const unavailableSeats = seats.filter(seat => takenSeats.has(seat));
	const availableSeats = seats.filter(seat => !takenSeats.has(seat));

	return (
		<main className='container mx-auto max-w-3xl space-y-8 px-4 py-6'>
			<BackLink to={seatPickerUrl(seats)} label='Change seats' />

			<OrderSummaryHeader screening={screening} />

			{movieQuery.data && <MovieCard movie={movieQuery.data} />}

			<UnavailableSeatsAlert
				unavailableSeats={unavailableSeats}
				chooseOtherSeatsUrl={seatPickerUrl(availableSeats)}
			/>

			<OrderTicketsCard
				screeningId={screeningId}
				seats={seats}
				takenSeats={takenSeats}
				ticketPrice={screening.ticketPrice}
			/>
		</main>
	);
};

export default OrderSummary;
