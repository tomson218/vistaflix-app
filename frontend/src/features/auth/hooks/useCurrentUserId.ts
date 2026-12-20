import { useMeQuery } from '@/features/auth/api/queries/useMeQuery';

// The logged-in user's id, or 0 (which queries skip) until it has loaded.
export const useCurrentUserId = () => {
	const { data: me } = useMeQuery();

	return me?.id ?? 0;
};
