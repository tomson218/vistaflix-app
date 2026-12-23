import { Download } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useDownloadTicketsPdfMutation } from '@/features/orders/api/mutations/useDownloadTicketsPdfMutation';
import {
	DOWNLOAD_TICKETS_PDF_TEXT,
	TICKETS_PDF_ERROR_MESSAGE,
	downloadTicketsPdfLabel,
} from '@/features/orders/constants/orderText';
import type { Order } from '@/features/orders/types/Order';

// Saves the order's tickets as a PDF, the file the confirmation e-mail carried.
export const DownloadTicketsPdfButton = ({ orderId }: { orderId: Order['id'] }) => {
	const { mutate: downloadTicketsPdf, isPending, isError } = useDownloadTicketsPdfMutation();

	return (
		<>
			<Button
				variant='outline'
				size='sm'
				className='flex-1 sm:flex-none'
				aria-label={downloadTicketsPdfLabel(orderId)}
				disabled={isPending}
				onClick={() => downloadTicketsPdf(orderId)}>
				<Download aria-hidden='true' /> {DOWNLOAD_TICKETS_PDF_TEXT}
			</Button>

			{/* Last in the card, on a row of its own. */}
			{isError && (
				<p role='alert' className='order-last w-full text-sm text-destructive'>
					{TICKETS_PDF_ERROR_MESSAGE}
				</p>
			)}
		</>
	);
};
