import { Badge } from '@/components/ui/badge';
import { FallbackImage } from '@/shared/components/FallbackImage';
import type { Movie } from '@/features/movies/types/Movie';

// A small poster for compact cards, with an "18+" badge for adult movies.
export const MovieThumbnail = ({
	posterPath,
	isAdult = false,
}: {
	posterPath?: Movie['posterPath'];
	isAdult?: Movie['adult'];
}) => (
	<figure className='relative w-20 shrink-0 overflow-hidden rounded-lg border border-border bg-muted sm:w-24'>
		<FallbackImage path={posterPath} className='aspect-2/3 w-full object-cover' />
		{isAdult && (
			<Badge
				variant='destructive'
				className='absolute top-1.5 left-1.5 bg-destructive text-background dark:bg-destructive px-1.5 text-[10px] font-bold'>
				18+
			</Badge>
		)}
	</figure>
);
