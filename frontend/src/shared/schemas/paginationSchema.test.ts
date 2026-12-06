import { describe, expect, it } from 'vitest';
import { FIRST_PAGE } from '@/shared/constants/pagination';
import { pageParamSchema } from '@/shared/schemas/paginationSchema';

describe('pageParamSchema', () => {
	it('reads a page number from the URL', () => {
		const result = pageParamSchema.parse('3');

		const expected = 3;
		expect(result).toBe(expected);
	});

	it.each([null, '', '0', '-2', '1.5', 'abc'])('falls back to the first page for %s', value => {
		const result = pageParamSchema.parse(value);

		const expected = FIRST_PAGE;
		expect(result).toBe(expected);
	});
});
