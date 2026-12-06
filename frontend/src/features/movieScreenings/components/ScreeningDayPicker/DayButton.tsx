import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { formatIsoDate, formatShortDayMonth, formatShortWeekday } from '@/shared/utils/formatDate';

type DayButtonProps = {
	day: Date;
	isToday: boolean;
	isSelected: boolean;
	onClick: () => void;
};

// One day of the day picker: weekday on top, date below; the picked day is lit in the accent colour.
export const DayButton = ({ day, isToday, isSelected, onClick }: DayButtonProps) => (
	<Button
		type='button'
		variant={isSelected ? 'default' : 'ghost'}
		onClick={onClick}
		aria-pressed={isSelected}
		className={cn(
			'h-auto min-w-18 flex-col gap-0 rounded-md px-3 py-2 font-mono',
			isSelected ? 'shadow-[0_0_24px] shadow-primary/30' : 'text-secondary-foreground hover:bg-secondary',
		)}>
		<span className='text-xs tracking-widest uppercase'>{isToday ? 'Today' : formatShortWeekday(day)}</span>
		<time dateTime={formatIsoDate(day)} className='mt-0.5 text-sm font-bold'>
			{formatShortDayMonth(day)}
		</time>
	</Button>
);
