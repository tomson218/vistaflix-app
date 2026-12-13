import { axiosInstance } from '@/api/axiosInstance';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { MovieInput, MovieListItem } from '@/features/admin/types/Admin';

// Adds a film, or updates it when an id is given; then refreshes every film list and the film itself.
export const useSaveMovieMutation = (movieId?: MovieListItem['id']) => {
	const queryClient = useQueryClient();
	const isNewMovie = movieId === undefined;

	const saveMovie = async (movie: MovieInput) => {
		if (isNewMovie) {
			await axiosInstance.post('/api/v1/movies', movie);
			return;
		}

		await axiosInstance.put(`/api/v1/movies/${movieId}`, movie);
	};

	return useMutation({
		mutationFn: saveMovie,
		onSuccess: async () => {
			await queryClient.invalidateQueries({ queryKey: ['movies'] });
			await queryClient.invalidateQueries({ queryKey: ['movie', movieId] });
		},
	});
};
