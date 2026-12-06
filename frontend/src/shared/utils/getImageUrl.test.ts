import { describe, expect, it } from 'vitest';
import { getImageUrl, PLACEHOLDER_IMAGE_URL } from '@/shared/utils/getImageUrl';

describe('getImageUrl', () => {
	it('prefixes a TMDB path', () => {
		const result = getImageUrl('/poster.jpg');

		const expected = 'https://image.tmdb.org/t/p/original/poster.jpg';
		expect(result).toBe(expected);
	});

	it('keeps a full URL', () => {
		const result = getImageUrl('https://example.com/poster.jpg');

		const expected = 'https://example.com/poster.jpg';
		expect(result).toBe(expected);
	});

	it.each([null, undefined, ''])('uses the placeholder when there is no image (%s)', path => {
		const result = getImageUrl(path);

		const expected = PLACEHOLDER_IMAGE_URL;
		expect(result).toBe(expected);
	});
});
