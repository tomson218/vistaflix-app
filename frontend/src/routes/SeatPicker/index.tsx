import { useMemo } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router';
import { orderSummaryPath } from '@/shared/constants/routes';
import { PageError } from '@/shared/components/PageError';
import { PageLoading } from '@/shared/components/PageLoading';
import { SeatSelectionBar } from '@/features/booking/components/SeatSelectionBar/SeatSelectionBar';
import { SeatSelectionPanel } from '@/features/booking/components/SeatSelectionPanel/SeatSelectionPanel';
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

	const isLoading = screeningQuery.isPending || seatsQuery.isPending;
	const hasFailed = screeningQuery.isError || seatsQuery.isError;

	if (isLoading) {
		return <PageLoading />;
	}

	if (hasFailed) {
		return <PageError message="We couldn't load this screening's seats. Please try again later." />;
	}

	const screening = screeningQuery.data;
	const isSelectionFull = availableSelection.length >= MAX_SEATS_PER_ORDER;
	const total = availableSelection.length * screening.ticketPrice;

	const handleToggleSeatClick = (seat: string) => {
		const isSelected = selectedSeats.includes(seat);
		const nextSeats = isSelected
			? selectedSeats.filter(selected => selected !== seat)
			: sortSeats([...selectedSeats, seat]);

		setSearchParams(
			currentParams => {
				const nextParams = new URLSearchParams(currentParams);
				const hasSeats = nextSeats.length > 0;

				if (hasSeats) {
					nextParams.set(SEATS_SEARCH_PARAM, toSeatsParam(nextSeats));
				} else {
					nextParams.delete(SEATS_SEARCH_PARAM);
				}

				return nextParams;
			},
			// Replace instead of push: "Back" should leave the seat picker, not undo clicks one by one.
			{ replace: true },
		);
	};

	const handleGoToOrderSummaryClick = () => {
		const params = new URLSearchParams({ [SEATS_SEARCH_PARAM]: toSeatsParam(availableSelection) });
		navigate(`${orderSummaryPath(screeningId)}?${params.toString()}`);
	};

	return (
		<main className='flex min-h-screen flex-col'>
			<SeatSelectionPanel
				screening={screening}
				takenSeats={takenSeats}
				selectedSeats={selectedSet}
				isSelectionFull={isSelectionFull}
				onToggleSeat={handleToggleSeatClick}
			/>

			{/* Stays visible while scrolling the seat map. */}
			<SeatSelectionBar seats={availableSelection} total={total} onContinue={handleGoToOrderSummaryClick} />
		</main>
	);
};

export default SeatPicker;
