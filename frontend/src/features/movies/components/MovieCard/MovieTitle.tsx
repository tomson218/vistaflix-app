import type { Movie } from '@/features/movies/types/Movie';
// The title, with the original one under it when it differs (e.g. a translated title).
export const MovieTitle = ({
	title,
	originalTitle,
}: {
	title: Movie['title'];
	originalTitle: Movie['originalTitle'];
}) => {
	const isOriginalTitleDifferent = originalTitle !== title;

	return (
		<hgroup>
			<h2 className='truncate text-lg font-semibold'>{title}</h2>
			{isOriginalTitleDifferent && (
				<p className='truncate text-sm text-muted-foreground italic'>{originalTitle}</p>
			)}
		</hgroup>
	);
};
