import { Link } from 'react-router';
import type { MovieScreening } from '@/features/movieScreenings/types/MovieScreening';
import { ScreeningCardBody } from '@/features/movieScreenings/components/MovieScreeningCard/ScreeningCardBody';
import { ShowtimeStub } from '@/features/movieScreenings/components/MovieScreeningCard/ShowtimeStub';
import { StubPunchHoles } from '@/features/movieScreenings/components/MovieScreeningCard/StubPunchHoles';
import { screeningDetailsPath } from '@/shared/constants/routes';

// One showtime, drawn as a cinema ticket: the time on a stub, the screening on the body.
// The whole card is one link to the screening details.
export const MovieScreeningCard = ({ movieScreening }: { movieScreening: MovieScreening }) => {
	const screeningDetailsUrl = screeningDetailsPath(movieScreening.id);

	return (
		<Link
			to={screeningDetailsUrl}
			className='group relative flex w-full overflow-hidden rounded-xl border border-border bg-card text-card-foreground transition-colors duration-200 hover:border-primary/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring'>
			<ShowtimeStub screeningDateTime={movieScreening.screeningDateTime} />
			<StubPunchHoles />
			<ScreeningCardBody
				name={movieScreening.name}
				description={movieScreening.description}
				cinemaHall={movieScreening.cinemaHall}
				ticketPrice={movieScreening.ticketPrice}
			/>
		</Link>
	);
};
