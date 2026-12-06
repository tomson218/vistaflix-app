import { describe, expect, it } from 'vitest';
import {
	isValidSeat,
	MAX_SEATS_PER_ORDER,
	parseSeatsParam,
	sortSeats,
	toSeatsParam,
} from '@/features/booking/seatLayout';
import { range } from '@/shared/utils/range';

describe('isValidSeat', () => {
	it.each(['A1', 'D6', 'H12'])('accepts %s', label => {
		expect(isValidSeat(label)).toBe(true);
	});

	it.each(['I1', 'A0', 'A13', 'a1', 'A', '1A', ''])('rejects "%s"', label => {
		expect(isValidSeat(label)).toBe(false);
	});
});

describe('sortSeats', () => {
	it('orders by row, then by seat number', () => {
		expect(sortSeats(['B1', 'A10', 'A2'])).toEqual(['A2', 'A10', 'B1']);
	});

	it('does not change the list it was given', () => {
		const seats = ['B1', 'A1'];

		sortSeats(seats);

		expect(seats).toEqual(['B1', 'A1']);
	});
});

describe('parseSeatsParam', () => {
	it('normalizes, removes invalid seats and duplicates, and sorts', () => {
		expect(parseSeatsParam(' d7,A2,A2,X9')).toEqual(['A2', 'D7']);
	});

	it('is empty without the parameter', () => {
		expect(parseSeatsParam(null)).toEqual([]);
	});

	it('keeps at most the seat limit', () => {
		const seats = range(12).map(index => `A${index + 1}`);

		expect(parseSeatsParam(seats.join(','))).toHaveLength(MAX_SEATS_PER_ORDER);
	});
});

describe('toSeatsParam', () => {
	it('writes the sorted seats back for the URL', () => {
		expect(toSeatsParam(new Set(['A10', 'A2']))).toBe('A2,A10');
	});

	it('reads back what it writes', () => {
		expect(parseSeatsParam(toSeatsParam(['C3', 'B4']))).toEqual(['B4', 'C3']);
	});
});
