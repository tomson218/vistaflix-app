import { describe, expect, it } from 'vitest';
import { getImageUrl, PLACEHOLDER_IMAGE_URL, TMDB_IMAGE_BASE_URL } from '@/shared/utils/getImageUrl';

describe('getImageUrl', () => {
	it('prefixes a TMDB path', () => {
		const posterPath = '/poster.jpg';

		const result = getImageUrl(posterPath);

		const expected = `${TMDB_IMAGE_BASE_URL}${posterPath}`;
		expect(result).toBe(expected);
	});

	it('keeps a full URL', () => {
		const fullUrl = 'https://example.com/poster.jpg';

		const result = getImageUrl(fullUrl);

		const expected = fullUrl;
		expect(result).toBe(expected);
	});

	it.each([null, undefined, ''])('uses the placeholder when there is no image (%s)', path => {
		const result = getImageUrl(path);

		const expected = PLACEHOLDER_IMAGE_URL;
		expect(result).toBe(expected);
	});
});
