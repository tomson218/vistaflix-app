import { cn } from '@/lib/utils';

// One hole on the top edge and one on the bottom edge of the tear line, in the colour of the panel behind the ticket.
const HOLE_POSITIONS = ['top-0 -translate-y-1/2', 'bottom-0 translate-y-1/2'];

// A large paper ticket with the tagline on its body and a seat on its stub, like the screening cards inside the app.
export const AuthTicket = () => (
	<figure className='flex w-full max-w-xl -rotate-3 rounded-xl bg-tertiary text-tertiary-foreground'>
		<blockquote className='flex-1 space-y-6 p-6 py-10 xl:p-10 xl:py-14'>
			<p className='font-heading text-4xl leading-[1.05] font-extrabold tracking-tight xl:text-5xl'>
				Lights down.
				<br />
				Story up.
			</p>
			<p className='text-sm text-pretty xl:text-base'>
				Pick a day, pick a seat, and we&apos;ll keep the best spot in the room for you.
			</p>
		</blockquote>

		{/* The stub is only decoration: its seat is an example, so screen readers skip it. */}
		<p
			aria-hidden='true'
			className='relative flex w-28 shrink-0 flex-col items-center justify-center gap-1 rounded-r-xl border-l-2 border-dashed border-tertiary-foreground/40 bg-primary xl:w-36'>
			{HOLE_POSITIONS.map(position => (
				<span
					key={position}
					className={cn('absolute -left-px size-6 -translate-x-1/2 rounded-full bg-card', position)}
				/>
			))}
			<span className='font-mono text-5xl font-bold tracking-tight xl:text-6xl'>D5</span>
			<span className='text-sm'>Row D, seat 5</span>
		</p>
	</figure>
);
