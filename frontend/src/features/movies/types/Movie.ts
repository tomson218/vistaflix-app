import type { BackendFeaturesMoviesGetAllMoviesGetAllMoviesEndpointData } from '@/api/generated';

export { Genre } from '@/api/generated';
export type { GetMovieResponse as Movie, GetAllMoviesResponse as MoviesResponse } from '@/api/generated';

export type MoviesQuery = BackendFeaturesMoviesGetAllMoviesGetAllMoviesEndpointData['query'];
