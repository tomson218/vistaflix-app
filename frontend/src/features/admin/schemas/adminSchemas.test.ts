import { describe, expect, it } from 'vitest';
import {
	GENRES_REQUIRED_MESSAGE,
	LANGUAGE_CODE_MESSAGE,
	movieFormSchema,
} from '@/features/admin/schemas/movieFormSchema';
import { MAX_TICKET_PRICE_IN_ZLOTY, screeningFormSchema } from '@/features/admin/schemas/screeningFormSchema';
import { Genre } from '@/features/movies/types/Movie';

const validMovie = {
	title: 'Northbound',
	originalTitle: 'Na Północ',
	originalLanguage: 'pl',
	overview: 'A courier races across a frozen border.',
	genres: [Genre.ACTION],
	releaseDate: '2026-10-23',
	posterPath: '',
	backdropPath: '',
	adult: false,
};

const validScreening = {
	movieId: 3,
	name: 'Evening Premiere',
	description: 'Prime-time screening in our main hall.',
	cinemaHall: 'Hall A',
	screeningDateTime: '2026-12-24T18:45',
	ticketPriceInZloty: 29.9,
};

const firstMessage = (result: { error?: { issues: { message: string }[] } }) => result.error?.issues[0]?.message;

describe('movieFormSchema', () => {
	it('accepts a valid film', () => {
		const result = movieFormSchema.safeParse(validMovie).success;

		expect(result).toBe(true);
	});

	it('rejects a title of only spaces', () => {
		const result = movieFormSchema.safeParse({ ...validMovie, title: '   ' }).success;

		expect(result).toBe(false);
	});

	it('asks for a two-letter language code', () => {
		const result = firstMessage(movieFormSchema.safeParse({ ...validMovie, originalLanguage: 'POL' }));

		const expected = LANGUAGE_CODE_MESSAGE;
		expect(result).toBe(expected);
	});

	it('asks for at least one genre', () => {
		const result = firstMessage(movieFormSchema.safeParse({ ...validMovie, genres: [] }));

		const expected = GENRES_REQUIRED_MESSAGE;
		expect(result).toBe(expected);
	});
});

describe('screeningFormSchema', () => {
	it('accepts a valid screening', () => {
		const result = screeningFormSchema.safeParse(validScreening).success;

		expect(result).toBe(true);
	});

	it('rejects a screening without a film', () => {
		const result = screeningFormSchema.safeParse({ ...validScreening, movieId: Number.NaN }).success;

		expect(result).toBe(false);
	});

	it('rejects a price above the limit', () => {
		const price = MAX_TICKET_PRICE_IN_ZLOTY + 1;

		const result = screeningFormSchema.safeParse({ ...validScreening, ticketPriceInZloty: price }).success;

		expect(result).toBe(false);
	});
});
