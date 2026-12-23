import type { UseFormRegisterReturn } from 'react-hook-form';
import { Label } from '@/components/ui/label';
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select';
import { SCREENING_MOVIE_ID } from '@/features/admin/constants/adminFields';
import type { MovieListItem } from '@/features/admin/types/Admin';

const MOVIE_ERROR_ID = 'screening-movie-error';

// The film a screening shows, with its validation message under it.
export const MovieSelectField = ({
	movies,
	error,
	registration,
}: {
	movies: MovieListItem[];
	error?: string;
	// register('movieId', ...) from the form.
	registration: UseFormRegisterReturn;
}) => {
	const hasError = Boolean(error);
	// Points screen readers at the message only while there is one.
	const describedBy = hasError ? MOVIE_ERROR_ID : undefined;

	return (
		<p className='grid gap-2'>
			<Label htmlFor={SCREENING_MOVIE_ID}>Film</Label>
			<NativeSelect
				id={SCREENING_MOVIE_ID}
				className='w-full'
				aria-invalid={hasError}
				aria-describedby={describedBy}
				{...registration}>
				<NativeSelectOption value=''>Choose a film</NativeSelectOption>
				{movies.map(movie => (
					<NativeSelectOption key={movie.id} value={movie.id}>
						{movie.title}
					</NativeSelectOption>
				))}
			</NativeSelect>
			{hasError && (
				<span id={MOVIE_ERROR_ID} role='alert' className='text-sm text-destructive'>
					{error}
				</span>
			)}
		</p>
	);
};
