import { Badge } from '@/components/ui/badge';
import type { Genre } from '@/features/movies/types/Movie';
import { getGenreTitle } from '@/shared/utils/genres';

// The movie's genres as small accent badges.
export const MovieGenres = ({ genres }: { genres: Genre[] }) => (
	<ul aria-label='Genres' className='flex flex-wrap gap-1.5'>
		{genres.map(genre => (
			<li key={genre}>
				<Badge variant='secondary' className='border-primary/20 bg-primary/10 text-primary'>
					{getGenreTitle(genre)}
				</Badge>
			</li>
		))}
	</ul>
);
