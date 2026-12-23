// The page title on the booking pages, with the step it belongs to under it.
export const BookingStepHeading = ({
	step,
	title,
}: {
	// e.g. "Step 1 of 2 · Choose your seats"
	step: string;
	title: string;
}) => (
	<hgroup className='space-y-1'>
		<h1 className='text-2xl font-bold tracking-tight text-balance sm:text-3xl'>{title}</h1>
		<p className='text-sm font-medium text-primary'>{step}</p>
	</hgroup>
);
