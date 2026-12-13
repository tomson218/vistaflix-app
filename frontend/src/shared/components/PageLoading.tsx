import { Spinner } from '@/components/ui/spinner';

// Full-page loading state for pages that can't show anything until their data arrives.
export const PageLoading = () => (
	<main aria-busy='true' className='flex min-h-screen items-center justify-center'>
		<Spinner className='size-8 text-primary' />
	</main>
);
