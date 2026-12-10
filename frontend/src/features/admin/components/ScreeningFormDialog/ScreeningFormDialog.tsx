import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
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
import { NativeSelect, NativeSelectOption } from '@/components/ui/native-select';
import { Spinner } from '@/components/ui/spinner';
import { ADD_SCREENING_LABEL, SAVE_CHANGES_LABEL } from '@/features/admin/constants/adminText';
import { useSaveScreeningMutation } from '@/features/admin/api/mutations/useSaveScreeningMutation';
import {
	SCREENING_DESCRIPTION_ID,
	SCREENING_MOVIE_ID,
	SCREENING_PRICE_ID,
	SCREENING_TEXT_FIELDS,
} from '@/features/admin/constants/adminFields';
import { screeningFormSchema } from '@/features/admin/schemas/screeningFormSchema';
import type { MovieListItem, ScreeningFormValues, ScreeningListItem } from '@/features/admin/types/Admin';
import { EMPTY_SCREENING_FORM, toScreeningFormValues, toScreeningInput } from '@/features/admin/utils/screeningForm';
import { FormField } from '@/shared/components/FormField';
import { TextareaField } from '@/shared/components/TextareaField';
import { applyServerErrors } from '@/shared/utils/applyServerErrors';

// Fields the API can report errors for.
const SCREENING_FIELD_NAMES: (keyof ScreeningFormValues)[] = [
	'movieId',
	'name',
	'description',
	'cinemaHall',
	'screeningDateTime',
];

// Schedules a screening, or edits the given one. Mounted only while open, so each opening starts from fresh values.
export const ScreeningFormDialog = ({
	screening,
	movies,
	onClose,
}: {
	screening?: ScreeningListItem;
	movies: MovieListItem[];
	onClose: () => void;
}) => {
	const isNewScreening = screening === undefined;
	const { mutate: saveScreening, isPending } = useSaveScreeningMutation(screening?.id);

	const {
		register,
		handleSubmit,
		setError,
		formState: { errors },
	} = useForm({
		resolver: zodResolver(screeningFormSchema),
		defaultValues: isNewScreening ? EMPTY_SCREENING_FORM : toScreeningFormValues(screening),
		mode: 'onTouched',
	});

	const handleSaveScreeningSubmit = handleSubmit(values =>
		saveScreening(toScreeningInput(values), {
			onSuccess: onClose,
			onError: error => applyServerErrors(error, setError, SCREENING_FIELD_NAMES),
		}),
	);

	const handleCloseDialogOpenChange = (isOpen: boolean) => {
		if (!isOpen) {
			onClose();
		}
	};

	const movieError = errors.movieId?.message;
	const movieErrorId = 'screening-movie-error';
	const hasMovieError = Boolean(movieError);
	// Points screen readers at the message only while there is one.
	const movieDescribedBy = hasMovieError ? movieErrorId : undefined;
	const priceError = errors.ticketPriceInZloty?.message;

	const submitLabel = isNewScreening ? ADD_SCREENING_LABEL : SAVE_CHANGES_LABEL;

	return (
		<Dialog open onOpenChange={handleCloseDialogOpenChange}>
			<DialogContent className='max-h-[90vh] overflow-y-auto sm:max-w-xl'>
				<DialogHeader>
					<DialogTitle>{isNewScreening ? 'Add a screening' : `Edit ${screening.name}`}</DialogTitle>
					<DialogDescription>The start time is in your own time zone.</DialogDescription>
				</DialogHeader>

				<form id='screening-form' onSubmit={handleSaveScreeningSubmit} noValidate className='grid gap-4'>
					<p className='grid gap-2'>
						<Label htmlFor={SCREENING_MOVIE_ID}>Film</Label>
						<NativeSelect
							id={SCREENING_MOVIE_ID}
							className='w-full'
							aria-invalid={hasMovieError}
							aria-describedby={movieDescribedBy}
							{...register('movieId', { valueAsNumber: true })}>
							<NativeSelectOption value=''>Choose a film</NativeSelectOption>
							{movies.map(movie => (
								<NativeSelectOption key={movie.id} value={movie.id}>
									{movie.title}
								</NativeSelectOption>
							))}
						</NativeSelect>
						{hasMovieError && (
							<span id={movieErrorId} role='alert' className='text-sm text-destructive'>
								{movieError}
							</span>
						)}
					</p>
					<fieldset className='grid gap-4 sm:grid-cols-2'>
						<legend className='sr-only'>When, where and for how much</legend>
						{SCREENING_TEXT_FIELDS.map(({ name, ...field }) => (
							<FormField key={name} {...field} error={errors[name]?.message} {...register(name)} />
						))}
						<FormField
							id={SCREENING_PRICE_ID}
							label='Ticket price (zł)'
							type='number'
							inputMode='decimal'
							min={0}
							step={0.01}
							error={priceError}
							{...register('ticketPriceInZloty', { valueAsNumber: true })}
						/>
					</fieldset>
					<TextareaField
						id={SCREENING_DESCRIPTION_ID}
						label='Description'
						rows={3}
						error={errors.description?.message}
						{...register('description')}
					/>
					{errors.root?.server && (
						<p role='alert' className='text-sm text-destructive'>
							{errors.root.server.message}
						</p>
					)}
				</form>

				<DialogFooter>
					<DialogClose render={<Button variant='outline' />}>Cancel</DialogClose>
					<Button type='submit' form='screening-form' disabled={isPending}>
						{isPending && <Spinner />}
						{submitLabel}
					</Button>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
};
