import { Link } from 'react-router';
import { Badge } from '@/components/ui/badge';
import { screeningDetailsPath } from '@/shared/constants/routes';
import type { MovieScreening } from '@/features/movieScreenings/types/MovieScreening';
import type { UserTicket } from '@/features/tickets/types/Ticket';

// The movie title, which links to the screening page, above the screening name (with a "Past" badge once it has ended).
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
			<h3 className='truncate text-lg font-semibold'>
				{/* The ::after covers the whole ticket body, so it's easy to tap. */}
				<Link to={screeningDetailsUrl} className='after:absolute after:inset-0 hover:underline'>
					{movieTitle}
				</Link>
			</h3>
			<p className='flex items-center gap-2 text-sm text-muted-foreground'>
				{screeningName}
				{isPast && <Badge variant='outline'>Past</Badge>}
			</p>
		</hgroup>
	);
};
