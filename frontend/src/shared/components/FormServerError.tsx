import type { FieldErrors, FieldValues } from 'react-hook-form';

// The form-wide error the API sent back (applyServerErrors puts it in errors.root.server), announced to screen readers.
export const FormServerError = <Values extends FieldValues>({ errors }: { errors: FieldErrors<Values> }) => {
	const message = errors.root?.server?.message;

	if (!message) {
		return null;
	}

	return (
		<p role='alert' className='text-sm text-destructive'>
			{message}
		</p>
	);
};
