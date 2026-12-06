import { describe, expect, it } from 'vitest';
import {
	formatDate,
	formatFullDate,
	formatIsoDate,
	formatShortDayMonth,
	formatShortWeekday,
} from '@/shared/utils/formatDate';

// Built from local parts, so the tests pass in any time zone.
const december5 = new Date(2026, 11, 5, 0, 30);

describe('formatDate helpers', () => {
	it('formats the full date', () => {
		const result = formatFullDate(december5);

		const expected = 'Saturday, December 5, 2026';
		expect(result).toBe(expected);
	});

	it('formats the date without the weekday', () => {
		const result = formatDate(december5);

		const expected = 'December 5, 2026';
		expect(result).toBe(expected);
	});

	it('formats the short day', () => {
		const result = formatShortDayMonth(december5);

		const expected = 'Dec 5';
		expect(result).toBe(expected);
	});

	it('formats the short weekday', () => {
		const result = formatShortWeekday(december5);

		const expected = 'Sat';
		expect(result).toBe(expected);
	});
});

describe('formatIsoDate', () => {
	it('uses the local date, not the UTC one', () => {
		// Half past midnight is still the previous day in UTC for time zones east of Greenwich.
		const result = formatIsoDate(december5);

		const expected = '2026-12-05';
		expect(result).toBe(expected);
	});

	it('pads the month and day', () => {
		const result = formatIsoDate(new Date(2026, 0, 7));

		const expected = '2026-01-07';
		expect(result).toBe(expected);
	});
});
