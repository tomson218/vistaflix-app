import type { z } from 'zod';
import type { movieFormSchema } from '@/features/admin/schemas/movieFormSchema';
import type { screeningFormSchema } from '@/features/admin/schemas/screeningFormSchema';

export type {
	CreateMovieRequest as MovieInput,
	CreateMovieResponse as CreatedMovie,
	CreateMovieScreeningRequest as ScreeningInput,
	CreateMovieScreeningResponse as CreatedScreening,
	GetAllMoviesResponseMovieDto as MovieListItem,
	GetAllMovieScreeningsResponseMovieScreeningDto as ScreeningListItem,
} from '@/api/generated';

export type MovieFormValues = z.infer<typeof movieFormSchema>;

export type ScreeningFormValues = z.infer<typeof screeningFormSchema>;

// Which form dialog is open: null when closed, without an item when adding, with the item when editing.
export type FormDialogState<TItem> = { item?: TItem } | null;
