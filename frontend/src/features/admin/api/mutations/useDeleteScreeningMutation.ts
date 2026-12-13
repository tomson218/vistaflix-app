import { axiosInstance } from '@/api/axiosInstance';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { ScreeningListItem } from '@/features/admin/types/Admin';

// Deletes a screening. The API refuses (409) while it has tickets.
export const useDeleteScreeningMutation = () => {
	const queryClient = useQueryClient();

	const deleteScreening = async (screeningId: ScreeningListItem['id']) => {
		await axiosInstance.delete(`/api/v1/movieScreenings/${screeningId}`);
	};

	return useMutation({
		mutationFn: deleteScreening,
		onSuccess: () => queryClient.invalidateQueries({ queryKey: ['movieScreenings'] }),
	});
};
