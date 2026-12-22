import { cn } from '@/lib/utils';

// One hole on the top edge and one on the bottom edge, each half outside the card.
const HOLE_POSITIONS = ['top-0 -translate-y-1/2', 'bottom-0 translate-y-1/2'];

// The punched holes where the stub tears off, on the line between the stub (w-24, sm:w-32) and the body. Decorative.
export const StubPunchHoles = () =>
	HOLE_POSITIONS.map(position => (
		<span
			key={position}
			aria-hidden='true'
			className={cn('absolute left-24 size-3 -translate-x-1/2 rounded-full bg-background sm:left-32', position)}
		/>
	));
