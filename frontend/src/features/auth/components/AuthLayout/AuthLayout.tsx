import type { ReactNode } from 'react';
import { AuthBrandPanel } from '@/features/auth/components/AuthLayout/AuthBrandPanel';
import { AuthFormCard } from '@/features/auth/components/AuthLayout/AuthFormCard';

type AuthLayoutProps = {
	title: string;
	description: string;
	footer: ReactNode;
	children: ReactNode;
};

// Split screen shared by the login and register pages: a projector-beam brand panel on wide screens,
// the form card on the right (or alone on phones).
export const AuthLayout = ({ title, description, footer, children }: AuthLayoutProps) => (
	<main className='grid min-h-screen lg:grid-cols-[1.1fr_1fr]'>
		<AuthBrandPanel />
		<AuthFormCard title={title} description={description} footer={footer}>
			{children}
		</AuthFormCard>
	</main>
);
