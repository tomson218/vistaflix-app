import { range } from '@/shared/utils/range';

const SKELETON_CARD_COUNT = 6;

// Grey placeholder cards while the day's screenings load.
export const ScreeningSkeletons = () => (
	<ul aria-busy='true' className='grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4'>
		{range(SKELETON_CARD_COUNT).map(skeletonIndex => (
			<li
				key={skeletonIndex}
				className='h-32 w-full rounded-xl bg-muted/60 animate-pulse border border-border/50'
			/>
		))}
	</ul>
);
