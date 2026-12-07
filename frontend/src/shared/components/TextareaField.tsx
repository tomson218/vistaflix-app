import type { ComponentProps } from 'react';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';

// A labelled multi-line input with an accessible validation message, meant to be spread with react-hook-form's register().
export const TextareaField = ({
	id,
	label,
	error,
	...textareaProps
}: ComponentProps<typeof Textarea> & { id: string; label: string; error?: string }) => {
	const errorId = `${id}-error`;
	const hasError = Boolean(error);
	// Points screen readers at the message only while there is one.
	const describedBy = hasError ? errorId : undefined;

	return (
		<p className='grid gap-2'>
			<Label htmlFor={id}>{label}</Label>
			<Textarea id={id} aria-invalid={hasError} aria-describedby={describedBy} {...textareaProps} />
			{hasError && (
				<span id={errorId} role='alert' className='text-sm text-destructive'>
					{error}
				</span>
			)}
		</p>
	);
};
