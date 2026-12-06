import type { ReactNode } from 'react';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { GoogleSignInButton } from '@/features/auth/components/GoogleSignInButton/GoogleSignInButton';
import { BrandMark } from '@/shared/components/BrandMark';

type AuthFormCardProps = {
	title: string;
	description: string;
	footer: ReactNode;
	children: ReactNode;
};

// The right half of the auth pages: the form card, with the Google button under the form.
// The wordmark sits above the card on phones, where the brand panel is hidden.
export const AuthFormCard = ({ title, description, footer, children }: AuthFormCardProps) => (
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
);
