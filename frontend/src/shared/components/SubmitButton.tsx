import type { ComponentProps } from 'react';
import { Button } from '@/components/ui/button';
import { Spinner } from '@/components/ui/spinner';

// A form's submit button: shows a spinner and can't be pressed again while the form is being sent.
export const SubmitButton = ({
	isPending,
	children,
	...buttonProps
}: Omit<ComponentProps<typeof Button>, 'type' | 'disabled'> & { isPending: boolean }) => (
	<Button type='submit' disabled={isPending} {...buttonProps}>
		{isPending && <Spinner />}
		{children}
	</Button>
);
