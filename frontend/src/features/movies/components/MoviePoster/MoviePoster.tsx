import { Badge } from '@/components/ui/badge';
import { FallbackImage } from '@/shared/components/FallbackImage';

type MoviePosterProps = {
	posterPath?: string;
	title: string;
	isAdult?: boolean;
};

// The movie poster with an "18+" badge for adult movies; zooms in slightly on hover.
export const MoviePoster = ({ posterPath, title, isAdult = false }: MoviePosterProps) => (
	<figure className='group relative mx-auto w-full max-w-xs overflow-hidden rounded-xl border border-border shadow-2xl shadow-black/50 md:max-w-none'>
		<FallbackImage
			path={posterPath}
			alt={title}
			className='aspect-[2/3] w-full object-cover transition-transform duration-300 group-hover:scale-105'
		/>
		{isAdult && (
			<Badge variant='destructive' className='absolute top-3 left-3 px-2 py-1 font-bold'>
				18+
			</Badge>
		)}
	</figure>
);
