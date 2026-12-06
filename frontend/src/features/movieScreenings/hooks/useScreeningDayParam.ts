import { useSearchParams } from 'react-router';
import { PAGE_SEARCH_PARAM } from '@/shared/constants/pagination';
import { formatIsoDate } from '@/shared/utils/formatDate';

// The URL parameter that holds the picked day (?date=2026-12-08).
const DATE_SEARCH_PARAM = 'date';

// The day picked in the programme's date bar, kept in the URL so refresh and shared links show the same day.
// A missing or unknown date (e.g. a day that has passed) falls back to the first day, today.
export const useScreeningDayParam = (selectableDays: Date[]) => {
	const [searchParams, setSearchParams] = useSearchParams();
	const dateParam = searchParams.get(DATE_SEARCH_PARAM);

	const matchingDayIndex = selectableDays.findIndex(day => formatIsoDate(day) === dateParam);
	const isSelectableDay = matchingDayIndex >= 0;
	const selectedDayIndex = isSelectableDay ? matchingDayIndex : 0;

	const selectDay = (dayIndex: number) =>
		setSearchParams(currentParams => {
			const nextParams = new URLSearchParams(currentParams);
			nextParams.set(DATE_SEARCH_PARAM, formatIsoDate(selectableDays[dayIndex]));
			// Another day has other screenings, so it starts on its first page.
			nextParams.delete(PAGE_SEARCH_PARAM);

			return nextParams;
		});

	return [selectedDayIndex, selectDay] as const;
};
