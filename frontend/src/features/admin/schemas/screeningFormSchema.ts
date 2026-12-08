import { z } from 'zod';
import { zCreateMovieScreeningRequest } from '@/api/generated/zod.gen';

// 1000 zł: the backend's limit (100 000 grosze), entered in złoty.
export const MAX_TICKET_PRICE_IN_ZLOTY = 1000;

const { shape } = zCreateMovieScreeningRequest;

// The generated request schema with the "required" rules the backend checks, the start as the
// datetime-local input's "2026-12-24T18:45" text, and the price in złoty instead of grosze.
export const screeningFormSchema = zCreateMovieScreeningRequest.omit({ ticketPrice: true }).extend({
	// The empty "Choose a film" option gives NaN, which z.number() rejects.
	movieId: z.number('Choose a film.').int().positive('Choose a film.'),
	name: shape.name.trim().min(1, 'Enter a name, e.g. "Evening Premiere".'),
	description: shape.description.trim().min(1, 'Enter a short description.'),
	cinemaHall: shape.cinemaHall.trim().min(1, 'Enter the hall, e.g. "Hall A".'),
	screeningDateTime: z.iso.datetime({ local: true, message: 'Choose the date and time.' }),
	ticketPriceInZloty: z
		.number('Enter the ticket price.')
		.positive('The price must be more than 0 zł.')
		.max(MAX_TICKET_PRICE_IN_ZLOTY, `The price can be at most ${MAX_TICKET_PRICE_IN_ZLOTY} zł.`),
});
