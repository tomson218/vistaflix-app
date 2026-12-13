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
		const result = isValidSeat(label);

		expect(result).toBe(true);
	});

	it.each(['I1', 'A0', 'A13', 'a1', 'A', '1A', ''])('rejects "%s"', label => {
		const result = isValidSeat(label);

		expect(result).toBe(false);
	});
});

describe('sortSeats', () => {
	it('orders by row, then by seat number', () => {
		const result = sortSeats(['B1', 'A10', 'A2']);

		const expected = ['A2', 'A10', 'B1'];
		expect(result).toEqual(expected);
	});

	it('does not change the list it was given', () => {
		const seats = ['B1', 'A1'];

		sortSeats(seats);

		const expected = ['B1', 'A1'];
		expect(seats).toEqual(expected);
	});
});

describe('parseSeatsParam', () => {
	it('normalizes, removes invalid seats and duplicates, and sorts', () => {
		const result = parseSeatsParam(' d7,A2,A2,X9');

		const expected = ['A2', 'D7'];
		expect(result).toEqual(expected);
	});

	it('is empty without the parameter', () => {
		const result = parseSeatsParam(null);

		expect(result).toEqual([]);
	});

	it('keeps at most the seat limit', () => {
		const seats = range(12).map(index => `A${index + 1}`);

		const result = parseSeatsParam(seats.join(','));

		const expected = MAX_SEATS_PER_ORDER;
		expect(result).toHaveLength(expected);
	});
});

describe('toSeatsParam', () => {
	it('writes the sorted seats back for the URL', () => {
		const result = toSeatsParam(new Set(['A10', 'A2']));

		const expected = 'A2,A10';
		expect(result).toBe(expected);
	});

	it('reads back what it writes', () => {
		const result = parseSeatsParam(toSeatsParam(['C3', 'B4']));

		const expected = ['B4', 'C3'];
		expect(result).toEqual(expected);
	});
});
