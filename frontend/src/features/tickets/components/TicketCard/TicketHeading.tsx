import { Link } from 'react-router';
import { Badge } from '@/components/ui/badge';
import { screeningDetailsPath } from '@/shared/constants/routes';
import type { MovieScreening } from '@/features/movieScreenings/types/MovieScreening';
import type { UserTicket } from '@/features/tickets/types/Ticket';

// The screening name (with a "Past" badge once it has ended) above the movie title,
// which links to the screening page.
export const TicketHeading = ({
	screeningName,
	movieTitle,
	movieScreeningId,
	isPast,
}: {
	screeningName: UserTicket['screeningName'];
	movieTitle: UserTicket['movieTitle'];
	movieScreeningId: MovieScreening['id'];
	isPast: boolean;
}) => {
	const screeningDetailsUrl = screeningDetailsPath(movieScreeningId);

	return (
		<hgroup>
			<p className='flex items-center gap-2 font-mono text-xs tracking-widest text-primary uppercase'>
				{screeningName}
				{isPast && <Badge variant='outline'>Past</Badge>}
			</p>
			<h3 className='truncate text-lg font-semibold'>
				<Link to={screeningDetailsUrl} className='hover:underline'>
					{movieTitle}
				</Link>
			</h3>
		</hgroup>
	);
};
