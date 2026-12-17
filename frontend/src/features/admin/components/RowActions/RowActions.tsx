import { Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { deleteItemLabel, editItemLabel } from '@/features/admin/constants/adminText';

// Edit and delete buttons for one row of an admin table; the item's name tells screen readers which row.
export const RowActions = ({
	itemName,
	onEditClick,
	onDeleteClick,
}: {
	itemName: string;
	onEditClick: () => void;
	onDeleteClick: () => void;
}) => (
	<ul className='flex justify-end gap-1'>
		<li>
			<Button
				type='button'
				variant='ghost'
				size='icon-sm'
				aria-label={editItemLabel(itemName)}
				onClick={onEditClick}>
				<Pencil aria-hidden='true' />
			</Button>
		</li>
		<li>
			<Button
				type='button'
				variant='destructive'
				size='icon-sm'
				aria-label={deleteItemLabel(itemName)}
				onClick={onDeleteClick}>
				<Trash2 aria-hidden='true' />
			</Button>
		</li>
	</ul>
);
