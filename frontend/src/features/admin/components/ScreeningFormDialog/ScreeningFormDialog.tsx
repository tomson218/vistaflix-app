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
import { ADD_SCREENING_LABEL, SAVE_CHANGES_LABEL } from '@/features/admin/constants/adminText';
import { useSaveScreeningMutation } from '@/features/admin/api/mutations/useSaveScreeningMutation';
import { MovieSelectField } from '@/features/admin/components/ScreeningFormDialog/MovieSelectField';
import {
	SCREENING_DESCRIPTION_ID,
	SCREENING_PRICE_ID,
	SCREENING_TEXT_FIELDS,
} from '@/features/admin/constants/adminFields';
import { screeningFormSchema } from '@/features/admin/schemas/screeningFormSchema';
import type { MovieListItem, ScreeningFormValues, ScreeningListItem } from '@/features/admin/types/Admin';
import { screeningFormDefaults, toScreeningInput } from '@/features/admin/utils/screeningForm';
import { FormField } from '@/shared/components/FormField';
import { FormServerError } from '@/shared/components/FormServerError';
import { SubmitButton } from '@/shared/components/SubmitButton';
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

// The dialog's title and button for a new screening or for editing one.
const dialogText = (screening?: ScreeningListItem) => {
	const isNewScreening = screening === undefined;

	return isNewScreening
		? { title: 'Add a screening', submitLabel: ADD_SCREENING_LABEL }
		: { title: `Edit ${screening.name}`, submitLabel: SAVE_CHANGES_LABEL };
};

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
	const { title, submitLabel } = dialogText(screening);
	const { mutate: saveScreening, isPending } = useSaveScreeningMutation(screening?.id);

	const {
		register,
		handleSubmit,
		setError,
		formState: { errors },
	} = useForm({
		resolver: zodResolver(screeningFormSchema),
		defaultValues: screeningFormDefaults(screening),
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

	return (
		<Dialog open onOpenChange={handleCloseDialogOpenChange}>
			<DialogContent className='max-h-[90vh] overflow-y-auto sm:max-w-xl'>
				<DialogHeader>
					<DialogTitle>{title}</DialogTitle>
					<DialogDescription>The start time is in your own time zone.</DialogDescription>
				</DialogHeader>

				<form id='screening-form' onSubmit={handleSaveScreeningSubmit} noValidate className='grid gap-4'>
					<MovieSelectField
						movies={movies}
						error={errors.movieId?.message}
						registration={register('movieId', { valueAsNumber: true })}
					/>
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
							error={errors.ticketPriceInZloty?.message}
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
					<FormServerError errors={errors} />
				</form>

				<DialogFooter>
					<DialogClose render={<Button variant='outline' />}>Cancel</DialogClose>
					<SubmitButton form='screening-form' isPending={isPending}>
						{submitLabel}
					</SubmitButton>
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
};
