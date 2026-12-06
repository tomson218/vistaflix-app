import { describe, expect, it } from 'vitest';
import { FIRST_PAGE } from '@/shared/constants/pagination';
import { pageParamSchema } from '@/shared/schemas/paginationSchema';

describe('pageParamSchema', () => {
	it('reads a page number from the URL', () => {
		expect(pageParamSchema.parse('3')).toBe(3);
	});

	it.each([null, '', '0', '-2', '1.5', 'abc'])('falls back to the first page for %s', value => {
		expect(pageParamSchema.parse(value)).toBe(FIRST_PAGE);
	});
});
