import { isAxiosError } from 'axios';
import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';
import { zErrorResponse } from '@/api/generated/zod.gen';

const GENERIC_ERROR = 'Something went wrong. Please try again.';

// Maps a FastEndpoints error response onto the form: field errors go to their fields,
// anything else becomes a form-level ("root.server") error.
export const applyServerErrors = <TFieldValues extends FieldValues>(
	error: unknown,
	setError: UseFormSetError<TFieldValues>,
	fieldNames: readonly Path<TFieldValues>[],
) => {
	const parsed = isAxiosError(error) ? zErrorResponse.safeParse(error.response?.data) : null;

	if (!parsed?.success) {
		setError('root.server', { message: GENERIC_ERROR });
		return;
	}

	const serverErrors = Object.entries(parsed.data.errors).map(([key, messages]) => ({
		// Backend keys may be PascalCase ("Email"); form fields are camelCase ("email").
		fieldName: (key.charAt(0).toLowerCase() + key.slice(1)) as Path<TFieldValues>,
		messages,
	}));
	const isFormField = (fieldName: Path<TFieldValues>) => fieldNames.includes(fieldName);

	serverErrors
		.filter(serverError => isFormField(serverError.fieldName))
		.forEach(serverError => setError(serverError.fieldName, { message: serverError.messages[0] }));

	const otherMessages = serverErrors
		.filter(serverError => !isFormField(serverError.fieldName))
		.flatMap(serverError => serverError.messages);
	const hasOtherMessages = otherMessages.length > 0;

	if (hasOtherMessages) {
		setError('root.server', { message: otherMessages.join(' ') });
	}
};
