import { Badge } from '@/components/ui/badge';
import { FallbackImage } from '@/shared/components/FallbackImage';
import type { Movie } from '@/features/movies/types/Movie';

// The movie poster with an "18+" badge for adult movies.
export const MoviePoster = ({
	posterPath,
	title,
	isAdult = false,
}: {
	posterPath?: Movie['posterPath'];
	title: Movie['title'];
	isAdult?: Movie['adult'];
}) => (
	<figure className='relative mx-auto w-full max-w-xs overflow-hidden rounded-xl border border-border md:max-w-none'>
		<FallbackImage path={posterPath} alt={title} className='aspect-2/3 w-full object-cover' />
		{isAdult && (
			<Badge
				variant='destructive'
				className='absolute top-1.5 left-1.5 bg-destructive text-background dark:bg-destructive px-2 font-bold md:top-3 md:left-3'>
				18+
			</Badge>
		)}
	</figure>
);
