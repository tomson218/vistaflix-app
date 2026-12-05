import { BrandMark } from '@/shared/components/BrandMark';

// The left half of the login and register pages on wide screens: wordmark, tagline and a projector beam.
export const AuthBrandPanel = () => (
	<aside className='relative hidden overflow-hidden border-r border-border bg-card/40 p-12 lg:flex lg:flex-col lg:justify-between'>
		{/* The projector beam: a soft lime cone from the top-left corner (decorative). */}
		<span
			aria-hidden='true'
			className='pointer-events-none absolute -top-1/3 -left-1/4 h-[140%] w-[140%] bg-[conic-gradient(from_120deg_at_0%_0%,transparent_0deg,color-mix(in_oklch,var(--primary)_16%,transparent)_18deg,transparent_42deg)] blur-2xl'
		/>
		<BrandMark className='relative' />
		<blockquote className='relative max-w-md space-y-4'>
			<p className='font-heading text-5xl leading-[1.05] font-extrabold tracking-tight'>
				Lights down.
				<br />
				<span className='text-primary'>Story up.</span>
			</p>
			<p className='text-muted-foreground'>
				Pick a day, pick a seat, and we&apos;ll keep the best spot in the room for you.
			</p>
		</blockquote>
		<p className='relative font-mono text-xs tracking-widest text-muted-foreground uppercase'>
			Now showing · 14 days ahead
		</p>
	</aside>
);
