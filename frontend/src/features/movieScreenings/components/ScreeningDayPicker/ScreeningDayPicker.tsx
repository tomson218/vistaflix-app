import { useEffect, useState } from 'react';
import {
	Carousel,
	CarouselContent,
	CarouselItem,
	CarouselNext,
	CarouselPrevious,
	type CarouselApi,
} from '@/components/ui/carousel';
import { cn } from '@/lib/utils';
import { formatIsoDate, formatShortDayMonth, formatShortWeekday } from '@/shared/utils/formatDate';

type ScreeningDayPickerProps = {
	// Selectable days, the first one is today.
	days: Date[];
	selectedDayIndex: number;
	onSelectDay: (dayIndex: number) => void;
};

type DayButtonProps = {
	day: Date;
	isToday: boolean;
	isSelected: boolean;
	onClick: () => void;
};

// One day: weekday on top, date below; the picked day is lit in the accent colour.
const DayButton = ({ day, isToday, isSelected, onClick }: DayButtonProps) => (
	<button
		type='button'
		onClick={onClick}
		aria-pressed={isSelected}
		className={cn(
			'flex min-w-18 flex-col items-center justify-center rounded-md px-3 py-2 text-center font-mono transition-colors duration-200',
			isSelected
				? 'bg-primary text-primary-foreground shadow-[0_0_24px] shadow-primary/30'
				: 'text-secondary-foreground hover:bg-secondary',
		)}>
		<span className='text-xs tracking-widest uppercase'>{isToday ? 'Today' : formatShortWeekday(day)}</span>
		<time dateTime={formatIsoDate(day)} className='mt-0.5 text-sm font-bold'>
			{formatShortDayMonth(day)}
		</time>
	</button>
);

// A carousel of days: swipe or drag it on touch screens, or page through it with the arrows.
export const ScreeningDayPicker = ({ days, selectedDayIndex, onSelectDay }: ScreeningDayPickerProps) => {
	const [carouselApi, setCarouselApi] = useState<CarouselApi>();

	// Keep the picked day in view, e.g. after opening a link with ?date= of a day further ahead.
	// A tapped day is already visible, so the strip doesn't jump under the user's finger.
	useEffect(() => {
		if (!carouselApi) return;

		const isSelectedDayInView = carouselApi.slidesInView().includes(selectedDayIndex);
		if (!isSelectedDayInView) carouselApi.scrollTo(selectedDayIndex);
	}, [carouselApi, selectedDayIndex]);

	return (
		<nav aria-label='Screening dates' className='-mx-4 border-y border-border px-4 py-2'>
			<Carousel
				setApi={setCarouselApi}
				// One snap per day, so a day's index is also its scroll position for scrollTo().
				// inViewThreshold 1: only fully visible days count as "in view".
				opts={{ align: 'start', dragFree: true, containScroll: 'trimSnaps', inViewThreshold: 1 }}
				aria-label='Days'
				className='px-10'>
				<CarouselContent className='-ml-1'>
					{days.map((day, dayIndex) => (
						<CarouselItem key={formatIsoDate(day)} className='basis-auto pl-1'>
							<DayButton
								day={day}
								isToday={dayIndex === 0}
								isSelected={dayIndex === selectedDayIndex}
								onClick={() => onSelectDay(dayIndex)}
							/>
						</CarouselItem>
					))}
				</CarouselContent>
				<CarouselPrevious aria-label='Earlier days' className='left-0' />
				<CarouselNext aria-label='Later days' className='right-0' />
			</Carousel>
		</nav>
	);
};
