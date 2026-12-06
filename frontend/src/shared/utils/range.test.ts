import { describe, expect, it } from 'vitest';
import { range } from '@/shared/utils/range';

describe('range', () => {
	it('counts from zero', () => {
		expect(range(4)).toEqual([0, 1, 2, 3]);
	});

	it('is empty for zero', () => {
		expect(range(0)).toEqual([]);
	});
});
