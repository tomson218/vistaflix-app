import { axiosInstance } from '@/api/axiosInstance';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import type { MoviesQuery, MoviesResponse } from '@/features/movies/types/Movie';

// One page of movies, ordered by title.
export const useGetAllMoviesQuery = (query: MoviesQuery) => {
	const getAllMovies = async (): Promise<MoviesResponse> => {
		const response = await axiosInstance.get<MoviesResponse>('/api/v1/movies', { params: query });
		return response.data;
	};

	return useQuery({
		queryKey: ['movies', query],
		queryFn: getAllMovies,
		placeholderData: keepPreviousData,
	});
};
