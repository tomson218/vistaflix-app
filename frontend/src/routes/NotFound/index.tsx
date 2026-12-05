import { Clapperboard } from 'lucide-react';
import { Link } from 'react-router';
import { buttonVariants } from '@/components/ui/button';

const NotFound = () => {
	return (
		<main className='flex min-h-screen flex-col items-center justify-center gap-4 px-4 text-center'>
			<Clapperboard aria-hidden='true' className='size-12 text-primary' />
			<hgroup className='grid gap-2'>
				<h1 className='text-5xl font-extrabold tracking-tight'>404</h1>
				<p className='text-lg font-semibold'>This scene was cut</p>
			</hgroup>
			<p className='max-w-sm text-sm text-muted-foreground'>
				The page you&apos;re looking for doesn&apos;t exist or has been moved.
			</p>
			<Link to='/home' className={buttonVariants()}>
				Back to the programme
			</Link>
		</main>
	);
};

export default NotFound;
