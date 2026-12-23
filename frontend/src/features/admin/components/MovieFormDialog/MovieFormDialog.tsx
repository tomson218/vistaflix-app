import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { ADD_FILM_LABEL, SAVE_CHANGES_LABEL } from '@/features/admin/constants/adminText';
import { useSaveMovieMutation } from '@/features/admin/api/mutations/useSaveMovieMutation';
import { GenreSelect } from '@/features/admin/components/MovieFormDialog/GenreSelect';
import { MOVIE_OVERVIEW_ID, MOVIE_TEXT_FIELDS } from '@/features/admin/constants/adminFields';
import { movieFormSchema } from '@/features/admin/schemas/movieFormSchema';
import type { MovieFormValues, MovieListItem } from '@/features/admin/types/Admin';
import { movieFormDefaults, toMovieInput } from '@/features/admin/utils/movieForm';
import { FormField } from '@/shared/components/FormField';
import { FormServerError } from '@/shared/components/FormServerError';
import { SubmitButton } from '@/shared/components/SubmitButton';
import { TextareaField } from '@/shared/components/TextareaField';
import { applyServerErrors } from '@/shared/utils/applyServerErrors';

// Fields the API can report errors for.
const MOVIE_FIELD_NAMES: (keyof MovieFormValues)[] = [
	'title',
	'originalTitle',
	'originalLanguage',
	'overview',
	'genres',
	'releaseDate',
	'posterPath',
	'backdropPath',
];

// The dialog's title and button for a new film or for editing one.
const dialogText = (movie?: MovieListItem) => {
	const isNewMovie = movie === undefined;

	return isNewMovie
		? { title: 'Add a film', submitLabel: ADD_FILM_LABEL }
		: { title: `Edit ${movie.title}`, submitLabel: SAVE_CHANGES_LABEL };
};

// Adds a film, or edits the given one. Mounted only while open, so each opening starts from fresh values.
export const MovieFormDialog = ({ movie, onClose }: { movie?: MovieListItem; onClose: () => void }) => {
	const { title, submitLabel } = dialogText(movie);
	const { mutate: saveMovie, isPending } = useSaveMovieMutation(movie?.id);

	const {
		register,
		control,
		handleSubmit,
		setError,
		formState: { errors },
	} = useForm({
		resolver: zodResolver(movieFormSchema),
		defaultValues: movieFormDefaults(movie),
		mode: 'onTouched',
	});

	const handleSaveMovieSubmit = handleSubmit(values =>
		saveMovie(toMovieInput(values), {
			onSuccess: onClose,
			onError: error => applyServerErrors(error, setError, MOVIE_FIELD_NAMES),
		}),
	);

	const handleCloseDialogOpenChange = (isOpen: boolean) => {
		if (!isOpen) {
			onClose();
		}
	};

	return (
		<Dialog open onOpenChange={handleCloseDialogOpenChange}>
			<DialogContent className='max-h-[90vh] overflow-y-auto sm:max-w-2xl'>
				<DialogHeader>
					<DialogTitle>{title}</DialogTitle>
					<DialogDescription>Ratings and popularity come from the film data import.</DialogDescription>
				</DialogHeader>

				<form id='movie-form' onSubmit={handleSaveMovieSubmit} noValidate className='grid gap-4'>
					<fieldset className='grid gap-4 sm:grid-cols-2'>
						<legend className='sr-only'>Film details</legend>
						{MOVIE_TEXT_FIELDS.map(({ name, ...field }) => (
							<FormField key={name} {...field} error={errors[name]?.message} {...register(name)} />
						))}
					</fieldset>
					<TextareaField
						id={MOVIE_OVERVIEW_ID}
						label='Overview'
						rows={4}
						error={errors.overview?.message}
						{...register('overview')}
					/>
					<Controller
						control={control}
						name='genres'
						render={({ field, fieldState }) => (
							<GenreSelect
								value={field.value}
								error={fieldState.error?.message}
								onChange={field.onChange}
							/>
						)}
					/>
					<Controller
						control={control}
						name='adult'
						render={({ field }) => (
							<Label className='font-normal'>
								<Checkbox checked={field.value} onCheckedChange={field.onChange} />
								Adults only (18+)
							</Label>
						)}
					/>
					<FormServerError errors={errors} />
				</form>

				<DialogFooter>
					<DialogClose render={<Button variant='outline' />}>Cancel</DialogClose>
					<SubmitButton form='movie-form' isPending={isPending}>
						{submitLabel}
					</SubmitButton>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
};
