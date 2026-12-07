import { axiosInstance } from '@/api/axiosInstance';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { ScreeningInput, ScreeningListItem } from '@/features/admin/types/Admin';

// Schedules a screening, or updates it when an id is given; then refreshes the programme and the screening itself.
export const useSaveScreeningMutation = (screeningId?: ScreeningListItem['id']) => {
	const queryClient = useQueryClient();
	const isNewScreening = screeningId === undefined;

	const saveScreening = async (screening: ScreeningInput) => {
		if (isNewScreening) {
			await axiosInstance.post('/api/v1/movieScreenings', screening);
			return;
		}

		await axiosInstance.put(`/api/v1/movieScreenings/${screeningId}`, screening);
	};

	return useMutation({
		mutationFn: saveScreening,
		onSuccess: async () => {
			await queryClient.invalidateQueries({ queryKey: ['movieScreenings'] });
			await queryClient.invalidateQueries({ queryKey: ['movieScreening', screeningId] });
		},
	});
};
