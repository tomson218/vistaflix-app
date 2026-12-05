import { useGetMovieByIdQuery } from '@/features/movies/api/queries/useGetMovieByIdQuery';
import { useGetMovieScreeningByIdQuery } from '@/features/movieScreenings/api/queries/useGetMovieScreeningByIdQuery';
import { useParams, useNavigate } from 'react-router';
import { z } from 'zod';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Separator } from '@base-ui/react';
import { ArrowLeft, Ticket, ShieldAlert, Clapperboard } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { getImageUrl } from '@/shared/utils/getImageUrl';
import { MovieHeader } from '@/features/movies/components/MovieHeader/MovieHeader';
import { MoviePlot } from '@/features/movies/components/MoviePlot/MoviePlot';
import { MoviePoster } from '@/features/movies/components/MoviePoster/MoviePoster';
import { BookTicketLink } from '@/features/movieScreenings/components/BookTicketLink/BookTicketLink';
import { ScreeningDescription } from '@/features/movieScreenings/components/ScreeningDescription/ScreeningDescription';
import { ScreeningFacts } from '@/features/movieScreenings/components/ScreeningFacts/ScreeningFacts';

const idSchema = z.coerce.number().int({ message: 'Invalid format' });

const MovieScreeningDetails = () => {
	const { id } = useParams();
	const navigate = useNavigate();

	const result = idSchema.safeParse(id);

	const {
		data: movieScreening,
		isPending: isMovieScreeningPending,
		isError: isMovieScreeningError,
		error: movieScreeningError,
	} = useGetMovieScreeningByIdQuery(result.success ? result.data : 0);

	const {
		data: movieDetails,
		isPending: isMovieDetailsPending,
		isError: isMovieDetailsError,
		error: movieError,
	} = useGetMovieByIdQuery(movieScreening?.movieId ?? 0);

	if (!result.success) {
		return (
			<main className='container mx-auto px-4 py-16 text-center max-w-md'>
				<Card className='border-destructive/50 bg-destructive/5 p-6'>
					<ShieldAlert className='h-12 w-12 text-destructive mx-auto mb-3' />
					<h2 className='text-lg font-bold text-foreground'>Invalid screening link</h2>
					<p className='text-sm text-muted-foreground mt-1 mb-4'>
						The screening id in the address is not valid.
					</p>
					<Button variant='outline' onClick={() => navigate('/home')} className='w-full gap-2'>
						<ArrowLeft className='h-4 w-4' /> Back to the programme
					</Button>
				</Card>
			</main>
		);
	}

	if (isMovieScreeningPending || isMovieDetailsPending) {
		return <span>Loading...</span>;
	}

	const isLoading = isMovieScreeningPending || (!!movieScreening && isMovieDetailsPending);
	const isError = isMovieScreeningError || isMovieDetailsError;

	if (isMovieScreeningError || isMovieDetailsError) {
		return (
			<>
				<span>Error: {movieScreeningError?.message}</span>
				<span>Error: {movieError?.message}</span>
			</>
		);
	}

	// Loading status (Skeletons)
	if (isLoading) {
		return (
			<main aria-busy='true' className='container mx-auto max-w-6xl px-4 py-8 space-y-8'>
				<Skeleton className='h-8 w-32' />
				<article className='grid grid-cols-1 md:grid-cols-3 gap-8'>
					<Skeleton className='h-112.5 w-full rounded-xl' />
					<section className='md:col-span-2 space-y-4'>
						<Skeleton className='h-10 w-3/4' />
						<Skeleton className='h-6 w-1/2' />
						<Skeleton className='h-32 w-full rounded-xl' />
						<Skeleton className='h-24 w-full rounded-xl' />
					</section>
				</article>
			</main>
		);
	}

	// Error state
	if (isError || !movieScreening) {
		return (
			<main className='container mx-auto px-4 py-16 text-center max-w-md'>
				<Card className='p-6'>
					<Clapperboard className='h-12 w-12 text-muted-foreground mx-auto mb-3' />
					<h2 className='text-xl font-bold'>Something went wrong</h2>
					<p className='text-sm text-muted-foreground mt-1 mb-4'>We couldn't find this screening.</p>
					<Button onClick={() => navigate('/home')} className='gap-2'>
						<ArrowLeft className='h-4 w-4' /> Back to the programme
					</Button>
				</Card>
			</main>
		);
	}

	return (
		<main className='min-h-screen bg-background pb-16'>
			{/* Back button */}
			<nav className='container mx-auto max-w-6xl px-4 pt-6 pb-4'>
				<Button
					variant='ghost'
					size='sm'
					onClick={() => navigate(-1)}
					className='gap-2 text-muted-foreground hover:text-foreground'>
					<ArrowLeft className='h-4 w-4' /> Back
				</Button>
			</nav>

			{/* Top cinema banner with background (Hero Section) */}
			{/* Gradient over the blurred background (pseudo-element ::after) */}
			<section className='relative w-full bg-secondary overflow-hidden border-b border-border/40 after:absolute after:inset-0 after:bg-linear-to-t after:from-background after:via-background/85 after:to-background/50'>
				{/* Blurred title background (decorative) */}
				<img
					src={getImageUrl(movieDetails?.backdropPath)}
					alt=''
					aria-hidden='true'
					className='absolute inset-0 h-full w-full object-cover opacity-25 blur-md scale-105'
				/>

				<article className='container relative z-10 mx-auto max-w-6xl px-4 py-8 md:py-12 grid grid-cols-1 md:grid-cols-3 gap-8 items-start'>
					<MoviePoster
						posterPath={movieDetails?.posterPath}
						title={movieDetails?.title || movieScreening.name}
						isAdult={movieDetails?.adult}
					/>

					{/* Film and screening details */}
					<section className='md:col-span-2 space-y-6'>
						<MovieHeader movie={movieDetails} fallbackTitle={movieScreening.name} />

						<Separator />

						{/* Information on the date and venue */}
						<Card className='border border-border bg-card/80 backdrop-blur-sm'>
							<CardHeader className='pb-3'>
								<CardTitle className='font-mono text-xs tracking-[0.2em] uppercase flex items-center gap-2 text-muted-foreground'>
									<Ticket className='h-4 w-4' />
									Screening information
								</CardTitle>
							</CardHeader>
							<CardContent>
								<ScreeningFacts
									screeningDateTime={movieScreening.screeningDateTime}
									cinemaHall={movieScreening.cinemaHall}
								/>
							</CardContent>
						</Card>

						<ScreeningDescription
							description={movieScreening.description}
							fallback={movieDetails?.overview}
						/>
						<MoviePlot
							overview={movieDetails?.overview}
							screeningDescription={movieScreening.description}
						/>
						<BookTicketLink movieScreeningId={movieScreening.id} />
					</section>
				</article>
			</section>
		</main>
	);
};

export default MovieScreeningDetails;
