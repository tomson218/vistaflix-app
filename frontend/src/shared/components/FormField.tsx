import type { ComponentProps } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

// A labelled input with an accessible validation message, meant to be spread with react-hook-form's register().
export const FormField = ({
	id,
	label,
	error,
	...inputProps
}: ComponentProps<typeof Input> & { id: string; label: string; error?: string }) => {
	const errorId = `${id}-error`;
	const hasError = Boolean(error);
	// Points screen readers at the message only while there is one.
	const describedBy = hasError ? errorId : undefined;

	return (
		<p className='grid gap-2'>
			<Label htmlFor={id}>{label}</Label>
			<Input id={id} aria-invalid={hasError} aria-describedby={describedBy} {...inputProps} />
			{hasError && (
				<span id={errorId} role='alert' className='text-sm text-destructive'>
					{error}
				</span>
			)}
		</p>
	);
};
