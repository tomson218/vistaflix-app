import { Skeleton } from '@/components/ui/skeleton';

// The page's shape in grey while the screening and its movie load:
// the back button, then the poster beside the title, rating, screening information and description.
export const ScreeningDetailsSkeleton = () => (
	<main aria-busy='true' className='container mx-auto max-w-6xl px-4 py-8 space-y-8'>
		<Skeleton className='h-8 w-32' />
		<article className='grid grid-cols-1 md:grid-cols-3 gap-8'>
			<Skeleton className='h-112.5 w-full rounded-xl' />
			<section className='md:col-span-2 space-y-4'>
				<Skeleton className='h-10 w-3/4' />
				<Skeleton className='h-6 w-1/2' />
				<Skeleton className='h-32 w-full rounded-xl' />
				<Skeleton className='h-24 w-full rounded-xl' />
			</section>
		</article>
	</main>
);
