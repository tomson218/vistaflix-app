import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { formatIsoDate, formatShortDayMonth, formatShortWeekday } from '@/shared/utils/formatDate';

// One day of the day picker: weekday on top, date below; the picked day is filled with the accent colour.
export const DayButton = ({
	day,
	isToday,
	isSelected,
	onClick,
}: {
	day: Date;
	isToday: boolean;
	isSelected: boolean;
	onClick: () => void;
}) => (
	<Button
		type='button'
		variant={isSelected ? 'default' : 'ghost'}
		onClick={onClick}
		aria-pressed={isSelected}
		className={cn(
			// md:h-auto too, because the Button sets its own height again from md up.
			'h-auto min-w-18 flex-col gap-0 rounded-md px-3 py-2 md:h-auto',
			!isSelected && 'text-secondary-foreground hover:bg-secondary',
		)}>
		<span className='text-xs'>{isToday ? 'Today' : formatShortWeekday(day)}</span>
		<time dateTime={formatIsoDate(day)} className='mt-0.5 text-sm font-bold tabular-nums'>
			{formatShortDayMonth(day)}
		</time>
	</Button>
);
