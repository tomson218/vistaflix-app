import { useEffect, useState } from 'react';
import {
	Carousel,
	CarouselContent,
	CarouselItem,
	CarouselNext,
	CarouselPrevious,
	type CarouselApi,
} from '@/components/ui/carousel';
import { DayButton } from '@/features/movieScreenings/components/ScreeningDayPicker/DayButton';
import { formatIsoDate } from '@/shared/utils/formatDate';

// A carousel of days: swipe it on phones, where the arrows would cover the days, or page through it with the arrows
// from md up.
export const ScreeningDayPicker = ({
	days,
	selectedDayIndex,
	onSelectDay,
}: {
	// Selectable days, the first one is today.
	days: Date[];
	selectedDayIndex: number;
	onSelectDay: (dayIndex: number) => void;
}) => {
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
				className='md:px-10'>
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
				<CarouselPrevious aria-label='Earlier days' className='left-0 max-md:hidden' />
				<CarouselNext aria-label='Later days' className='right-0 max-md:hidden' />
			</Carousel>
		</nav>
	);
};
