export { Genre } from '@/api/generated';
export type {
	GetMovieResponse as Movie,
	GetAllMoviesResponse as MoviesResponse,
	GetAllMoviesResponseMovieDto as MovieListItem,
} from '@/api/generated';

import type { BackendFeaturesMoviesGetAllMoviesGetAllMoviesEndpointData } from '@/api/generated';

export type MoviesQuery = BackendFeaturesMoviesGetAllMoviesGetAllMoviesEndpointData['query'];
