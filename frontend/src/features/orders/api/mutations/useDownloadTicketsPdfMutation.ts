import { axiosInstance } from '@/api/axiosInstance';
import { useMutation } from '@tanstack/react-query';
import { ticketsPdfFileName } from '@/features/orders/constants/orderText';
import type { Order } from '@/features/orders/types/Order';
import { saveFile } from '@/shared/utils/saveFile';

// The first download of an older order makes its PDF on the server, which can take longer than the default timeout.
const TICKETS_PDF_TIMEOUT_MS = 20_000;

// Downloads the PDF with an order's tickets, the same file the confirmation e-mail carried. It goes through axios
// rather than a plain link, so an expired session is refreshed first instead of ending in a 401 page.
export const useDownloadTicketsPdfMutation = () => {
	const downloadTicketsPdf = async (orderId: Order['id']) => {
		const response = await axiosInstance.get<Blob>(`/api/v1/orders/${orderId}/tickets-pdf`, {
			responseType: 'blob',
			timeout: TICKETS_PDF_TIMEOUT_MS,
		});
		saveFile(response.data, ticketsPdfFileName(orderId));
	};

	return useMutation({
		mutationFn: downloadTicketsPdf,
	});
};
