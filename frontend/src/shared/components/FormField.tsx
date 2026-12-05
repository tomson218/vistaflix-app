import type { ComponentProps } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

type FormFieldProps = ComponentProps<typeof Input> & {
	id: string;
	label: string;
	error?: string;
};

// A labelled input with an accessible validation message, meant to be spread with react-hook-form's register().
export const FormField = ({ id, label, error, ...inputProps }: FormFieldProps) => {
	const errorId = `${id}-error`;

	return (
		<p className='grid gap-2'>
			<Label htmlFor={id}>{label}</Label>
			<Input
				id={id}
				aria-invalid={Boolean(error)}
				aria-describedby={error ? errorId : undefined}
				{...inputProps}
			/>
			{error && (
				<span id={errorId} role='alert' className='text-sm text-destructive'>
					{error}
				</span>
			)}
		</p>
	);
};
