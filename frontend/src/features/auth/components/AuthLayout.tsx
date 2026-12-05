import type { ReactNode } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { GoogleSignInButton } from '@/features/auth/components/GoogleSignInButton';
import { BrandMark } from '@/shared/components/BrandMark';

type AuthLayoutProps = {
	title: string;
	description: string;
	footer: ReactNode;
	children: ReactNode;
};

// Split screen shared by the login and register pages: a projector-beam brand panel on wide screens,
// the form card on the right (or alone on phones).
export const AuthLayout = ({ title, description, footer, children }: AuthLayoutProps) => {
	return (
		<main className='grid min-h-screen lg:grid-cols-[1.1fr_1fr]'>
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

			<section className='flex flex-col items-center justify-center gap-8 px-4 py-10'>
				<BrandMark className='lg:hidden' />
				<Card className='w-full max-w-md border border-border bg-card/80 shadow-2xl backdrop-blur'>
					<CardHeader>
						<CardTitle>
							<h1 className='text-2xl font-bold tracking-tight'>{title}</h1>
						</CardTitle>
						<CardDescription>{description}</CardDescription>
					</CardHeader>
					<CardContent className='grid gap-4'>
						{children}
						<GoogleSignInButton />
					</CardContent>
					<CardFooter className='justify-center text-sm text-muted-foreground'>{footer}</CardFooter>
				</Card>
			</section>
		</main>
	);
};
