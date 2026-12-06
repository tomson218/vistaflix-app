import { Globe } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import type { Movie } from '@/features/movies/types/Movie';
import { getGenreTitle } from '@/shared/utils/genres';

// Genre badges followed by the original language with a globe icon (e.g. "EN").
export const MovieTags = ({
	genres = [],
	originalLanguage,
}: {
	genres?: Movie['genres'];
	originalLanguage?: Movie['originalLanguage'];
}) => (
	<ul className='flex flex-wrap items-center gap-2'>
		{genres.map(genre => (
			<li key={genre}>
				<Badge variant='secondary' className='border-border bg-secondary text-secondary-foreground'>
					{getGenreTitle(genre)}
				</Badge>
			</li>
		))}
		{originalLanguage && (
			<li>
				<Badge variant='outline' className='flex items-center gap-1 text-xs uppercase'>
					<Globe aria-hidden='true' className='size-3' />
					{originalLanguage}
				</Badge>
			</li>
		)}
	</ul>
);
