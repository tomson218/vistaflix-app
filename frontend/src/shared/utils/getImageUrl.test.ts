import { describe, expect, it } from 'vitest';
import { getImageUrl, PLACEHOLDER_IMAGE_URL } from '@/shared/utils/getImageUrl';

describe('getImageUrl', () => {
	it('prefixes a TMDB path', () => {
		expect(getImageUrl('/poster.jpg')).toBe('https://image.tmdb.org/t/p/original/poster.jpg');
	});

	it('keeps a full URL', () => {
		expect(getImageUrl('https://example.com/poster.jpg')).toBe('https://example.com/poster.jpg');
	});

	it.each([null, undefined, ''])('uses the placeholder when there is no image (%s)', path => {
		expect(getImageUrl(path)).toBe(PLACEHOLDER_IMAGE_URL);
	});
});
