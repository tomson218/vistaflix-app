import { isAxiosError } from 'axios';
import { zErrorResponse } from '@/api/generated/zod.gen';
import { GENERIC_SERVER_ERROR_MESSAGE } from '@/shared/constants/formErrors';

// The first message of a FastEndpoints error response (e.g. why a delete was refused), or a generic one.
export const getServerErrorMessage = (error: unknown) => {
	const parsed = isAxiosError(error) ? zErrorResponse.safeParse(error.response?.data) : null;
	const messages = parsed?.success ? Object.values(parsed.data.errors).flat() : [];

	return messages[0] ?? GENERIC_SERVER_ERROR_MESSAGE;
};

// Why the mutation's last call was refused, or undefined while it hasn't failed.
export const getMutationErrorMessage = (mutation: { isError: boolean; error: unknown }) =>
	mutation.isError ? getServerErrorMessage(mutation.error) : undefined;
