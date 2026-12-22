import { Skeleton } from '@/components/ui/skeleton';

// The page's shape in grey while the screening and its movie load:
// the back button, then the poster beside the title, rating, screening information and description.
export const ScreeningDetailsSkeleton = () => (
	<main aria-busy='true' className='container mx-auto max-w-6xl px-4 py-6 space-y-8'>
		<Skeleton className='h-8 w-32' />
		<article className='grid grid-cols-[7rem_1fr] md:grid-cols-3 gap-x-4 gap-y-5 md:gap-8'>
			<Skeleton className='aspect-2/3 w-full rounded-xl' />
			<section className='contents *:not-first:col-span-2 md:col-span-2 md:block md:space-y-4'>
				<Skeleton className='h-10 w-3/4' />
				<Skeleton className='h-6 w-1/2' />
				<Skeleton className='h-24 w-full rounded-xl' />
			</section>
		</article>
	</main>
);
