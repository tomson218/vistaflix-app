import type { ScreeningFormValues, ScreeningInput, ScreeningListItem } from '@/features/admin/types/Admin';
import { formatIsoDate } from '@/shared/utils/formatDate';

const GROSZE_PER_ZLOTY = 100;

export const EMPTY_SCREENING_FORM: ScreeningFormValues = {
	movieId: Number.NaN,
	name: '',
	description: '',
	cinemaHall: '',
	screeningDateTime: '',
	ticketPriceInZloty: Number.NaN,
};

// e.g. "2026-12-24T18:45" in the admin's own time zone, as a datetime-local input expects.
export const toDateTimeLocal = (date: Date) => {
	const hours = String(date.getHours()).padStart(2, '0');
	const minutes = String(date.getMinutes()).padStart(2, '0');

	return `${formatIsoDate(date)}T${hours}:${minutes}`;
};

// The form's starting values: empty for a new screening, the screening's own when editing.
export const screeningFormDefaults = (screening?: ScreeningListItem): ScreeningFormValues => {
	const isNewScreening = screening === undefined;

	return isNewScreening ? EMPTY_SCREENING_FORM : toScreeningFormValues(screening);
};

export const toScreeningFormValues = (screening: ScreeningListItem): ScreeningFormValues => ({
	movieId: screening.movieId,
	name: screening.name,
	description: screening.description,
	cinemaHall: screening.cinemaHall,
	screeningDateTime: toDateTimeLocal(new Date(screening.screeningDateTime)),
	ticketPriceInZloty: screening.ticketPrice / GROSZE_PER_ZLOTY,
});

// The datetime-local text is read in the admin's time zone and sent in UTC; the price goes in grosze.
export const toScreeningInput = ({
	ticketPriceInZloty,
	screeningDateTime,
	...values
}: ScreeningFormValues): ScreeningInput => ({
	...values,
	screeningDateTime: new Date(screeningDateTime).toISOString(),
	ticketPrice: Math.round(ticketPriceInZloty * GROSZE_PER_ZLOTY),
});
