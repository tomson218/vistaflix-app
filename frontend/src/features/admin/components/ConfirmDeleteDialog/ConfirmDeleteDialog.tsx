import {
	AlertDialog,
	AlertDialogAction,
	AlertDialogCancel,
	AlertDialogContent,
	AlertDialogDescription,
	AlertDialogFooter,
	AlertDialogHeader,
	AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Spinner } from '@/components/ui/spinner';
import { DELETE_LABEL } from '@/features/admin/constants/adminText';

// Asks before deleting; stays open on failure to show why (e.g. tickets are already sold).
export const ConfirmDeleteDialog = ({
	title,
	description,
	isPending,
	errorMessage,
	onConfirm,
	onClose,
}: {
	title: string;
	description: string;
	isPending: boolean;
	errorMessage?: string;
	onConfirm: () => void;
	onClose: () => void;
}) => {
	const handleCloseDialogOpenChange = (isOpen: boolean) => {
		if (!isOpen) {
			onClose();
		}
	};

	return (
		<AlertDialog open onOpenChange={handleCloseDialogOpenChange}>
			<AlertDialogContent>
				<AlertDialogHeader>
					<AlertDialogTitle>{title}</AlertDialogTitle>
					<AlertDialogDescription>{description}</AlertDialogDescription>
				</AlertDialogHeader>
				{errorMessage && (
					<p role='alert' className='text-sm text-destructive'>
						{errorMessage}
					</p>
				)}
				<AlertDialogFooter>
					<AlertDialogCancel disabled={isPending}>Cancel</AlertDialogCancel>
					<AlertDialogAction variant='destructive' disabled={isPending} onClick={onConfirm}>
						{isPending && <Spinner />}
						{DELETE_LABEL}
					</AlertDialogAction>
				</AlertDialogFooter>
			</AlertDialogContent>
		</AlertDialog>
	);
};
