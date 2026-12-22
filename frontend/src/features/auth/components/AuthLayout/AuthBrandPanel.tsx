import { AuthTicket } from '@/features/auth/components/AuthLayout/AuthTicket';
import { BrandMark } from '@/shared/components/BrandMark';

// The left half of the login and register pages on wide screens: wordmark and the tagline on a large ticket.
export const AuthBrandPanel = () => (
	<aside className='hidden border-r border-border bg-card p-12 lg:flex lg:flex-col lg:justify-between'>
		<BrandMark />
		<AuthTicket />
		<p className='text-sm text-muted-foreground'>Now showing · 14 days ahead</p>
	</aside>
);
