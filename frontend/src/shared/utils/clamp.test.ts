import { describe, expect, it } from 'vitest';
import { clamp } from '@/shared/utils/clamp';

describe('clamp', () => {
	it.each([
		{ value: 100, expected: 200 },
		{ value: 300, expected: 300 },
		{ value: 450, expected: 400 },
	])('keeps $value between 200 and 400', ({ value, expected }) => {
		const result = clamp(value, 200, 400);

		expect(result).toBe(expected);
	});
});
