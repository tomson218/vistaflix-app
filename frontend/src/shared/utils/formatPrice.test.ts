import { describe, expect, it } from 'vitest';
import { formatPrice } from '@/shared/utils/formatPrice';

// Intl puts a no-break space before "zł"; compare with plain spaces.
const withPlainSpaces = (text: string) => text.replace(/\s/g, ' ');

describe('formatPrice', () => {
	it('turns grosze into złoty', () => {
		expect(withPlainSpaces(formatPrice(2500))).toBe('25,00 zł');
	});

	it('keeps the grosze', () => {
		expect(withPlainSpaces(formatPrice(1999))).toBe('19,99 zł');
	});

	it('formats zero', () => {
		expect(withPlainSpaces(formatPrice(0))).toBe('0,00 zł');
	});
});
