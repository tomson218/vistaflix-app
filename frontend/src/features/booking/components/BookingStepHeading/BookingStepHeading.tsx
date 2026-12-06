type BookingStepHeadingProps = {
	// e.g. "Step 1 of 2 · Choose your seats"
	step: string;
	title: string;
};

// The step label above the page title on the booking pages.
export const BookingStepHeading = ({ step, title }: BookingStepHeadingProps) => (
	<hgroup>
		<p className='font-mono text-xs tracking-[0.2em] text-primary uppercase'>{step}</p>
		<h1 className='text-3xl font-bold tracking-tight'>{title}</h1>
	</hgroup>
);
