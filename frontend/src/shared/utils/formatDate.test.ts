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
		expect(formatFullDate(december5)).toBe('Saturday, December 5, 2026');
	});

	it('formats the date without the weekday', () => {
		expect(formatDate(december5)).toBe('December 5, 2026');
	});

	it('formats the short day and weekday', () => {
		expect(formatShortDayMonth(december5)).toBe('Dec 5');
		expect(formatShortWeekday(december5)).toBe('Sat');
	});
});

describe('formatIsoDate', () => {
	it('uses the local date, not the UTC one', () => {
		// Half past midnight is still the previous day in UTC for time zones east of Greenwich.
		expect(formatIsoDate(december5)).toBe('2026-12-05');
	});

	it('pads the month and day', () => {
		expect(formatIsoDate(new Date(2026, 0, 7))).toBe('2026-01-07');
	});
});
