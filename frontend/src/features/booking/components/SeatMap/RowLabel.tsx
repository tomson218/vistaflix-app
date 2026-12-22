import { cn } from '@/lib/utils';

// The row letter: in the walkway on phones, on both sides of the row from sm up. Decorative, as each seat's name
// already says its row.
export const RowLabel = ({ row, className }: { row: string; className?: string }) => (
	<span
		aria-hidden='true'
		className={cn('w-4 text-center font-mono text-xs font-semibold text-muted-foreground md:text-sm', className)}>
		{row}
	</span>
);
