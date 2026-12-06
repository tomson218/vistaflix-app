import { describe, expect, it } from 'vitest';
import { range } from '@/shared/utils/range';

describe('range', () => {
	it('counts from zero', () => {
		const result = range(4);

		const expected = [0, 1, 2, 3];
		expect(result).toEqual(expected);
	});

	it('is empty for zero', () => {
		const result = range(0);

		expect(result).toEqual([]);
	});
});
