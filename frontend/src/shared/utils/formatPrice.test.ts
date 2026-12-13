import { describe, expect, it } from 'vitest';
import { formatPrice } from '@/shared/utils/formatPrice';

// Intl puts a no-break space before "zł"; compare with plain spaces.
const withPlainSpaces = (text: string) => text.replace(/\s/g, ' ');

describe('formatPrice', () => {
	it.each([
		{ grosze: 2500, expected: '25,00 zł' },
		{ grosze: 1999, expected: '19,99 zł' },
		{ grosze: 0, expected: '0,00 zł' },
	])('formats $grosze grosze as $expected', ({ grosze, expected }) => {
		const result = withPlainSpaces(formatPrice(grosze));

		expect(result).toBe(expected);
	});
});
