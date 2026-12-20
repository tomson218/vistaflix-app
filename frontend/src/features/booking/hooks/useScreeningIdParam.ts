import { useParams } from 'react-router';
import { screeningIdParamSchema } from '@/features/booking/schemas/bookingSchema';

// The screening id from the route. It is 0 when the id is invalid, and queries skip id 0.
export const useScreeningIdParam = () => {
	const { id } = useParams();
	const parsedId = screeningIdParamSchema.safeParse(id);

	return { isValidScreeningId: parsedId.success, screeningId: parsedId.success ? parsedId.data : 0 };
};
