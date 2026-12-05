import type { ReactNode } from 'react';
import type { LucideIcon } from 'lucide-react';

type ScreeningFactTileProps = {
	icon: LucideIcon;
	label: string;
	children: ReactNode;
};

// One "when/where" tile: an icon, a small label and the value.
export const ScreeningFactTile = ({ icon: Icon, label, children }: ScreeningFactTileProps) => (
	<li className='flex items-center gap-3 rounded-md border border-border bg-secondary/60 p-3'>
		<Icon aria-hidden='true' className='size-5 shrink-0 text-primary' />
		<dl>
			<dt className='text-xs font-medium text-muted-foreground'>{label}</dt>
			<dd className='font-mono text-sm font-bold'>{children}</dd>
		</dl>
	</li>
);
