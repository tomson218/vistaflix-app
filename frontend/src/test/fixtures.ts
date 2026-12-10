import { UserRole, type AuthUser } from '@/features/auth/types/Auth';
import { Genre, type Movie } from '@/features/movies/types/Movie';
import type { MovieScreening } from '@/features/movieScreenings/types/MovieScreening';

// Sample API answers for the integration tests, typed with the generated API types.

export const PASSWORD = 'Secret123!';

export const customer: AuthUser = {
	id: 1,
	firstName: 'John',
	lastName: 'Smith',
	email: 'john@example.com',
	phoneNumber: '+44 7700 900123',
	role: UserRole.USER,
};

export const admin: AuthUser = { ...customer, id: 2, email: 'admin@example.com', role: UserRole.ADMIN };

export const movie: Movie = {
	id: 3,
	adult: false,
	backdropPath: '',
	title: 'Northbound',
	originalLanguage: 'fr',
	originalTitle: 'Vers le Nord',
	overview: 'A courier races across a frozen border.',
	posterPath: '',
	mediaType: 'movie',
	genres: [Genre.ACTION, Genre.THRILLER],
	popularity: 12.5,
	releaseDate: '2026-10-23T00:00:00Z',
	video: false,
	voteAverage: 7.4,
	voteCount: 320,
};

// Tomorrow at 19:45 local time, so it can still be booked.
const tomorrowEvening = () => {
	const now = new Date();
	return new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 19, 45).toISOString();
};

export const screening: MovieScreening = {
	id: 4,
	movieId: movie.id,
	name: 'Evening Premiere',
	description: 'Prime-time screening in our main hall.',
	cinemaHall: 'Hall A',
	screeningDateTime: tomorrowEvening(),
	ticketPrice: 2900,
};
