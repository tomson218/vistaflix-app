import { useGetMovieByIdQuery } from '@/features/movies/api/queries/useGetMovieByIdQuery';
import type { MovieScreening } from '@/features/movieScreenings/types/MovieScreening';

// The movie a screening shows. It waits for the screening, which says which movie that is.
export const useScreeningMovieQuery = (screening?: MovieScreening) => useGetMovieByIdQuery(screening?.movieId ?? 0);
