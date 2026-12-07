import { axiosInstance } from '@/api/axiosInstance';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { MovieListItem } from '@/features/admin/types/Admin';

// Deletes a film and its screenings. The API refuses (409) while any of them has tickets.
export const useDeleteMovieMutation = () => {
	const queryClient = useQueryClient();

	const deleteMovie = async (movieId: MovieListItem['id']) => {
		await axiosInstance.delete(`/api/v1/movies/${movieId}`);
	};

	return useMutation({
		mutationFn: deleteMovie,
		onSuccess: async () => {
			await queryClient.invalidateQueries({ queryKey: ['movies'] });
			await queryClient.invalidateQueries({ queryKey: ['movieScreenings'] });
		},
	});
};
