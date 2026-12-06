import { axiosInstance } from '@/api/axiosInstance';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import type { MovieScreeningsQuery, MovieScreeningsResponse } from '@/features/movieScreenings/types/MovieScreening';

// One page of screenings, earliest first; "from"/"to" limit it to a date range.
export const useGetAllMovieScreeningsQuery = (query: MovieScreeningsQuery) => {
	const getAllMovieScreenings = async (): Promise<MovieScreeningsResponse> => {
		const response = await axiosInstance.get<MovieScreeningsResponse>('/api/v1/movieScreenings', { params: query });
		return response.data;
	};

	return useQuery({
		queryKey: ['movieScreenings', query],
		queryFn: getAllMovieScreenings,
		// Keep showing the current page while the next one loads, instead of a blank list.
		placeholderData: keepPreviousData,
	});
};
