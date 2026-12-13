import { useMemo } from 'react';
import { DayScreenings } from '@/features/movieScreenings/components/DayScreenings/DayScreenings';
import { ProgrammeIntro } from '@/features/movieScreenings/components/ProgrammeIntro/ProgrammeIntro';
import { ScreeningDayPicker } from '@/features/movieScreenings/components/ScreeningDayPicker/ScreeningDayPicker';
import { useScreeningDayParam } from '@/features/movieScreenings/hooks/useScreeningDayParam';
import { AppHeader } from '@/shared/components/AppHeader';
import { range } from '@/shared/utils/range';
import { rangeDates } from '@/shared/utils/rangeDates';

const MS_PER_DAY = 24 * 60 * 60 * 1000;

const Home = () => {
	// All selectable days, from today up to two weeks from now, each at local midnight.
	const selectableDays = useMemo(() => {
		const [firstDay, lastDay] = rangeDates();
		// Rounded, because a daylight-saving change makes one day 23 or 25 hours long.
		const dayCount = Math.round((lastDay.getTime() - firstDay.getTime()) / MS_PER_DAY) + 1;

		return range(dayCount).map(
			dayOffset => new Date(firstDay.getFullYear(), firstDay.getMonth(), firstDay.getDate() + dayOffset),
		);
	}, []);

	// The picked day lives in the URL: /home?date=2026-12-08
	const [selectedDayIndex, selectDay] = useScreeningDayParam(selectableDays);
	const selectedDay = selectableDays[selectedDayIndex];

	return (
		<main className='container mx-auto space-y-8 px-4 py-8 max-w-7xl'>
			<AppHeader />
			<ProgrammeIntro />

			{/* Day picker: a carousel of the next two weeks */}
			<ScreeningDayPicker days={selectableDays} selectedDayIndex={selectedDayIndex} onSelectDay={selectDay} />

			<DayScreenings day={selectedDay} />
		</main>
	);
};

export default Home;
