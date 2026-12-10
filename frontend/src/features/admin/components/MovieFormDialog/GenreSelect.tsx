import { Label } from '@/components/ui/label';
import { MOVIE_GENRES_ID } from '@/features/admin/constants/adminFields';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Genre } from '@/features/movies/types/Movie';
import { getGenreTitle } from '@/shared/utils/genres';

const GENRES = Object.values(Genre);

// A dropdown where several genres can be chosen; they are kept in the order of the list.
export const GenreSelect = ({
	value,
	error,
	onChange,
}: {
	value: Genre[];
	error?: string;
	onChange: (genres: Genre[]) => void;
}) => {
	const errorId = 'movie-genres-error';
	const hasError = Boolean(error);
	// Points screen readers at the message only while there is one.
	const describedBy = hasError ? errorId : undefined;

	const handleChooseGenresChange = (chosenGenres: Genre[]) =>
		onChange(GENRES.filter(genre => chosenGenres.includes(genre)));

	const formatChosenGenres = (chosenGenres: Genre[]) => {
		const hasGenres = chosenGenres.length > 0;

		return hasGenres ? chosenGenres.map(getGenreTitle).join(', ') : 'Choose genres';
	};

	return (
		<p className='grid gap-2'>
			<Label htmlFor={MOVIE_GENRES_ID}>Genres</Label>
			<Select multiple value={value} onValueChange={handleChooseGenresChange}>
				<SelectTrigger
					id={MOVIE_GENRES_ID}
					className='w-full'
					aria-invalid={hasError}
					aria-describedby={describedBy}>
					<SelectValue>{formatChosenGenres}</SelectValue>
				</SelectTrigger>
				<SelectContent>
					{GENRES.map(genre => (
						<SelectItem key={genre} value={genre}>
							{getGenreTitle(genre)}
						</SelectItem>
					))}
				</SelectContent>
			</Select>
			{hasError && (
				<span id={errorId} role='alert' className='text-sm text-destructive'>
					{error}
				</span>
			)}
		</p>
	);
};
