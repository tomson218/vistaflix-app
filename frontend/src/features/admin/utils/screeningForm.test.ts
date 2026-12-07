import { describe, expect, it } from 'vitest';
import type { ScreeningFormValues, ScreeningListItem } from '@/features/admin/types/Admin';
import { toDateTimeLocal, toScreeningFormValues, toScreeningInput } from '@/features/admin/utils/screeningForm';

const formValues: ScreeningFormValues = {
	movieId: 3,
	name: 'Evening Premiere',
	description: 'Prime-time screening in our main hall.',
	cinemaHall: 'Hall A',
	screeningDateTime: '2026-12-24T18:45',
	ticketPriceInZloty: 29.9,
};

describe('toDateTimeLocal', () => {
	it("writes the date in the datetime-local input's format", () => {
		const result = toDateTimeLocal(new Date(2026, 11, 4, 9, 5));

		const expected = '2026-12-04T09:05';
		expect(result).toBe(expected);
	});
});

describe('toScreeningInput', () => {
	it('sends the price in grosze', () => {
		const result = toScreeningInput(formValues).ticketPrice;

		const expected = 2990;
		expect(result).toBe(expected);
	});

	it("sends the start in UTC, read in the admin's time zone", () => {
		const result = toScreeningInput(formValues).screeningDateTime;

		const expected = new Date(2026, 11, 24, 18, 45).toISOString();
		expect(result).toBe(expected);
	});
});

describe('toScreeningFormValues', () => {
	it('turns a screening back into the values it was saved from', () => {
		const screening: ScreeningListItem = { ...toScreeningInput(formValues), id: 12 };

		const result = toScreeningFormValues(screening);

		const expected = formValues;
		expect(result).toEqual(expected);
	});
});
