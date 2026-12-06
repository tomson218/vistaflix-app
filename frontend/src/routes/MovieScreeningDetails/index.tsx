import { useParams } from 'react-router';
import { Clapperboard, ShieldAlert } from 'lucide-react';
import { screeningIdParamSchema } from '@/features/booking/schemas/bookingSchema';
import { useGetMovieByIdQuery } from '@/features/movies/api/queries/useGetMovieByIdQuery';
import { useGetMovieScreeningByIdQuery } from '@/features/movieScreenings/api/queries/useGetMovieScreeningByIdQuery';
import { ScreeningDetailsPanel } from '@/features/movieScreenings/components/ScreeningDetails/ScreeningDetailsPanel';
import { ScreeningDetailsSkeleton } from '@/features/movieScreenings/components/ScreeningDetails/ScreeningDetailsSkeleton';
import { BackButton } from '@/shared/components/BackButton';
import { PageError } from '@/shared/components/PageError';

const MovieScreeningDetails = () => {
	const { id } = useParams();
	const parsedId = screeningIdParamSchema.safeParse(id);
	const screeningId = parsedId.success ? parsedId.data : 0;

	const screeningQuery = useGetMovieScreeningByIdQuery(screeningId);
	// Waits for the screening, which says which movie it shows.
	const movieQuery = useGetMovieByIdQuery(screeningQuery.data?.movieId ?? 0);

	if (!parsedId.success) {
		return (
			<PageError
				icon={ShieldAlert}
				tone='destructive'
				title='Invalid screening link'
				message='The screening id in the address is not valid.'
			/>
		);
	}

	const hasFailed = screeningQuery.isError || movieQuery.isError;
	const isLoading = screeningQuery.isPending || movieQuery.isPending;

	if (hasFailed) {
		return <PageError icon={Clapperboard} message="We couldn't find this screening." />;
	}

	if (isLoading) {
		return <ScreeningDetailsSkeleton />;
	}

	return (
		<main className='min-h-screen bg-background pb-16'>
			<BackButton className='container mx-auto max-w-6xl px-4 pt-6 pb-4' />
			<ScreeningDetailsPanel movieScreening={screeningQuery.data} movie={movieQuery.data} />
		</main>
	);
};

export default MovieScreeningDetails;
