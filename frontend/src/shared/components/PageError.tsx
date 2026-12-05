import { Link } from 'react-router';
import { buttonVariants } from '@/components/ui/button';

type PageErrorProps = {
	message: string;
	title?: string;
};

// Full-page error state with a way back to the programme.
export const PageError = ({ message, title = 'Something went wrong' }: PageErrorProps) => (
	<main className='flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center'>
		<h1 className='text-xl font-semibold'>{title}</h1>
		<p className='max-w-sm text-sm text-muted-foreground'>{message}</p>
		<Link to='/home' className={buttonVariants({ variant: 'outline' })}>
			Back to the programme
		</Link>
	</main>
);
