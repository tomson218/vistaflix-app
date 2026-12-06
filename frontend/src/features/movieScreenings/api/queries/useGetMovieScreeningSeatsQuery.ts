import { axiosInstance } from '@/api/axiosInstance';
import type { MovieScreening, MovieScreeningSeats } from '@/features/movieScreenings/types/MovieScreening';
import { useQuery } from '@tanstack/react-query';

// Seats that already have a ticket for the screening.
export const useGetMovieScreeningSeatsQuery = (id: MovieScreening['id']) => {
	const getMovieScreeningSeats = async (): Promise<MovieScreeningSeats> => {
		const response = await axiosInstance.get<MovieScreeningSeats>(`/api/v1/movieScreenings/${id}/seats`);
		return response.data;
	};

	return useQuery({
		queryKey: ['movieScreeningSeats', id],
		queryFn: getMovieScreeningSeats,
		enabled: !!id,
		// Seats sell quickly, so always re-check when the picker or summary is opened.
		staleTime: 0,
	});
};
