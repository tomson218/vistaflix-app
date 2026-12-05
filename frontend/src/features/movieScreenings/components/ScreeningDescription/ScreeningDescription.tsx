const NO_DESCRIPTION = 'No description for this screening.';

type ScreeningDescriptionProps = {
	description: string;
	// Used when the screening has no description of its own, e.g. the movie's overview.
	fallback?: string;
};

// What this particular screening is about (e.g. "Prime-time screening in our main hall").
export const ScreeningDescription = ({ description, fallback }: ScreeningDescriptionProps) => (
	<section className='space-y-3 pt-2'>
		<h2 className='text-lg font-semibold text-foreground'>Description of the screening</h2>
		<p className='text-sm leading-relaxed text-muted-foreground'>{description || fallback || NO_DESCRIPTION}</p>
	</section>
);
