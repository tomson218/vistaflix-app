export type {
	GetMovieScreeningResponse as MovieScreening,
	GetAllMovieScreeningsResponse as MovieScreeningsResponse,
	GetMovieScreeningSeatsResponse as MovieScreeningSeats,
} from '@/api/generated';

import type { BackendFeaturesMovieScreeningsGetAllMovieScreeningsGetAllMovieScreeningsEndpointData } from '@/api/generated';

// Query parameters of the screenings list: page, page size and an optional date range.
export type MovieScreeningsQuery =
	BackendFeaturesMovieScreeningsGetAllMovieScreeningsGetAllMovieScreeningsEndpointData['query'];
