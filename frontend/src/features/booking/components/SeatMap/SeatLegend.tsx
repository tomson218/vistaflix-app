import { cn } from '@/lib/utils';

type LegendItem = {
	label: string;
	// Classes that draw the small seat swatch in the colours of that status.
	swatchClassName: string;
};

const LEGEND_ITEMS: LegendItem[] = [
	{ label: 'Available', swatchClassName: 'border border-border bg-secondary' },
	{ label: 'Selected', swatchClassName: 'bg-primary' },
	{ label: 'Taken', swatchClassName: 'bg-seat-taken' },
];

// What each seat colour means.
export const SeatLegend = () => (
	<ul aria-label='Legend' className='flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-foreground'>
		{LEGEND_ITEMS.map(({ label, swatchClassName }) => (
			<li key={label} className='flex items-center gap-2'>
				<span aria-hidden='true' className={cn('size-4 rounded-t-md rounded-b-sm', swatchClassName)} />
				{label}
			</li>
		))}
	</ul>
);
