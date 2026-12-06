import { Ticket } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { MovieScreening } from '@/features/movieScreenings/types/MovieScreening';
import { ScreeningFacts } from '@/features/movieScreenings/components/ScreeningFacts/ScreeningFacts';

type ScreeningInfoCardProps = Pick<MovieScreening, 'screeningDateTime' | 'cinemaHall'>;

// When and where the screening takes place.
export const ScreeningInfoCard = ({ screeningDateTime, cinemaHall }: ScreeningInfoCardProps) => (
	<Card className='border border-border bg-card/80 backdrop-blur-sm'>
		<CardHeader className='pb-3'>
			<CardTitle className='font-mono text-xs tracking-[0.2em] uppercase flex items-center gap-2 text-muted-foreground'>
				<Ticket aria-hidden='true' className='size-4' />
				Screening information
			</CardTitle>
		</CardHeader>
		<CardContent>
			<ScreeningFacts screeningDateTime={screeningDateTime} cinemaHall={cinemaHall} />
		</CardContent>
	</Card>
);
