// @vitest-environment jsdom
import { screen, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
	MY_ORDERS_TITLE,
	NO_ORDERS_TITLE,
	TICKETS_PDF_ERROR_MESSAGE,
	downloadTicketsPdfLabel,
	orderHeading,
	ticketsPdfFileName,
	viewOrderTicketsLabel,
} from '@/features/orders/constants/orderText';
import type { UserOrder } from '@/features/orders/types/Order';
import {
	MY_TICKETS_TITLE,
	NO_ORDER_TICKETS_DESCRIPTION,
	NO_TICKETS_TITLE,
	SHOW_ALL_TICKETS_LABEL,
	orderTicketsDescription,
} from '@/features/tickets/constants/ticketText';
import { TicketPeriod, type UserTicket } from '@/features/tickets/types/Ticket';
import { MY_ACCOUNT_TITLE, NOT_GIVEN } from '@/features/users/constants/userText';
import {
	ACCOUNT_PATH,
	ORDERS_PATH,
	TICKETS_PATH,
	orderTicketsPath,
	screeningDetailsPath,
} from '@/shared/constants/routes';
import { customer, movie, screening } from '@/test/fixtures';
import { apiUrl, loggedInAs, pageOf, server, setupMockApi } from '@/test/mockApi';
import { renderApp } from '@/test/renderApp';
import { LOG_OUT_LABEL } from '@/features/auth/constants/authText';
import {
	ACCOUNT_NAV_LABEL,
	MENU_NAV_LABEL,
	MY_ACCOUNT_LABEL,
	MY_ORDERS_LABEL,
	MY_TICKETS_LABEL,
	OPEN_MENU_LABEL,
} from '@/shared/constants/navText';

setupMockApi();

const order: UserOrder = {
	id: 12,
	totalAmount: 2 * screening.ticketPrice,
	userId: customer.id,
	createdAt: new Date(2026, 11, 5, 18, 30).toISOString(),
	ticketCount: 2,
};

const ticket: UserTicket = {
	id: 20,
	orderId: order.id,
	seating: 'D6',
	amount: screening.ticketPrice,
	movieScreeningId: screening.id,
	screeningName: screening.name,
	cinemaHall: screening.cinemaHall,
	screeningDateTime: screening.screeningDateTime,
	movieId: movie.id,
	movieTitle: movie.title,
	posterPath: '',
};

const pastTicket: UserTicket = { ...ticket, id: 21, seating: 'A1', screeningName: 'Last Week' };

// Answers the ticket lists: upcoming and past tickets separately, as the API filters them.
const ticketsHandler = (upcoming: UserTicket[], past: UserTicket[], onRequest?: (url: URL) => void) =>
	http.get(apiUrl(`/api/v1/tickets/users/${customer.id}`), ({ request }) => {
		const url = new URL(request.url);
		onRequest?.(url);
		const isPast = url.searchParams.get('period') === TicketPeriod.PAST;

		return HttpResponse.json(pageOf(isPast ? past : upcoming));
	});

describe('My tickets', () => {
	it('shows upcoming and past tickets', async () => {
		server.use(loggedInAs(customer), ticketsHandler([ticket], [pastTicket]));
		renderApp(TICKETS_PATH);

		const result = await screen.findByText(pastTicket.screeningName);

		expect(result).toBeInTheDocument();
	});

	it('links each ticket to its screening', async () => {
		server.use(loggedInAs(customer), ticketsHandler([ticket], []));
		renderApp(TICKETS_PATH);

		const result = await screen.findByRole('link', { name: movie.title });

		expect(result).toHaveAttribute('href', screeningDetailsPath(screening.id));
	});

	it('says so when there are no tickets yet', async () => {
		server.use(loggedInAs(customer), ticketsHandler([], []));
		renderApp(TICKETS_PATH);

		const result = await screen.findByText(NO_TICKETS_TITLE);

		expect(result).toBeInTheDocument();
	});

	it('asks the API only for the tickets of the chosen order', async () => {
		const requestedOrderIds = new Set<string | null>();
		server.use(
			loggedInAs(customer),
			ticketsHandler([], [], url => requestedOrderIds.add(url.searchParams.get('orderId'))),
		);
		renderApp(orderTicketsPath(order.id));
		await screen.findByText(NO_ORDER_TICKETS_DESCRIPTION);

		const result = [...requestedOrderIds];

		const expected = [String(order.id)];
		expect(result).toEqual(expected);
	});

	it('names the order and links back to all tickets when showing one order', async () => {
		server.use(loggedInAs(customer), ticketsHandler([ticket], []));
		const app = renderApp(orderTicketsPath(order.id));
		await screen.findByText(orderTicketsDescription(order.id));

		await app.user.click(screen.getByRole('link', { name: SHOW_ALL_TICKETS_LABEL }));

		const result = app.search();
		const expected = '';
		expect(result).toBe(expected);
	});
});

describe('My orders', () => {
	it('lists the orders', async () => {
		server.use(
			loggedInAs(customer),
			http.get(apiUrl(`/api/v1/orders/users/${customer.id}`), () => HttpResponse.json(pageOf([order]))),
		);
		renderApp(ORDERS_PATH);

		const result = await screen.findByRole('heading', { name: orderHeading(order.id) });

		expect(result).toBeInTheDocument();
	});

	it("opens an order's tickets", async () => {
		server.use(
			loggedInAs(customer),
			http.get(apiUrl(`/api/v1/orders/users/${customer.id}`), () => HttpResponse.json(pageOf([order]))),
			ticketsHandler([ticket], []),
		);
		const app = renderApp(ORDERS_PATH);

		await app.user.click(await screen.findByRole('link', { name: viewOrderTicketsLabel(order.id) }));

		const result = await screen.findByRole('heading', { name: MY_TICKETS_TITLE });
		expect(result).toBeInTheDocument();
	});

	describe('tickets PDF', () => {
		const ordersHandler = http.get(apiUrl(`/api/v1/orders/users/${customer.id}`), () =>
			HttpResponse.json(pageOf([order])),
		);
		const pdfUrl = apiUrl(`/api/v1/orders/${order.id}/tickets-pdf`);

		// jsdom can't download files, so the object URL is stubbed and each saved file name recorded.
		const recordDownloads = () => {
			const savedFileNames: string[] = [];
			vi.spyOn(URL, 'createObjectURL').mockReturnValue('blob:tickets');
			vi.spyOn(URL, 'revokeObjectURL').mockImplementation(() => {});
			vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(function (this: HTMLAnchorElement) {
				savedFileNames.push(this.download);
			});
			return savedFileNames;
		};

		afterEach(() => {
			vi.restoreAllMocks();
		});

		it("saves the order's tickets as a PDF", async () => {
			server.use(
				loggedInAs(customer),
				ordersHandler,
				http.get(
					pdfUrl,
					() => new HttpResponse(new Blob(['%PDF']), { headers: { 'Content-Type': 'application/pdf' } }),
				),
			);
			const savedFileNames = recordDownloads();
			const app = renderApp(ORDERS_PATH);

			await app.user.click(await screen.findByRole('button', { name: downloadTicketsPdfLabel(order.id) }));

			const expected = [ticketsPdfFileName(order.id)];
			await vi.waitFor(() => expect(savedFileNames).toEqual(expected));
		});

		it('says so when the download fails', async () => {
			server.use(
				loggedInAs(customer),
				ordersHandler,
				http.get(pdfUrl, () => new HttpResponse(null, { status: 500 })),
			);
			const app = renderApp(ORDERS_PATH);

			await app.user.click(await screen.findByRole('button', { name: downloadTicketsPdfLabel(order.id) }));

			const result = await screen.findByRole('alert');
			expect(result).toHaveTextContent(TICKETS_PDF_ERROR_MESSAGE);
		});
	});

	it('says so when there are no orders yet', async () => {
		server.use(
			loggedInAs(customer),
			http.get(apiUrl(`/api/v1/orders/users/${customer.id}`), () => HttpResponse.json(pageOf([]))),
		);
		renderApp(ORDERS_PATH);

		const result = await screen.findByText(NO_ORDERS_TITLE);

		expect(result).toBeInTheDocument();
	});
});

describe('My account', () => {
	it("shows the user's e-mail", async () => {
		server.use(
			loggedInAs(customer),
			http.get(apiUrl(`/api/v1/users/${customer.id}`), () => HttpResponse.json(customer)),
		);
		renderApp(ACCOUNT_PATH);

		const result = await screen.findByText(customer.email);

		expect(result).toBeInTheDocument();
	});

	it('marks a missing phone number as not given', async () => {
		server.use(
			loggedInAs(customer),
			http.get(apiUrl(`/api/v1/users/${customer.id}`), () => HttpResponse.json({ ...customer, phoneNumber: '' })),
		);
		renderApp(ACCOUNT_PATH);

		const result = await screen.findByText(NOT_GIVEN);

		expect(result).toBeInTheDocument();
	});

	it('links to the other account pages', async () => {
		server.use(
			loggedInAs(customer),
			http.get(apiUrl(`/api/v1/users/${customer.id}`), () => HttpResponse.json(customer)),
			http.get(apiUrl(`/api/v1/orders/users/${customer.id}`), () => HttpResponse.json(pageOf([]))),
		);
		const app = renderApp(ACCOUNT_PATH);
		await screen.findByRole('heading', { name: MY_ACCOUNT_TITLE });

		const pageLinks = screen.getAllByRole('link', { name: MY_ORDERS_TITLE });
		await app.user.click(pageLinks[pageLinks.length - 1]);

		const result = await screen.findByRole('heading', { name: MY_ORDERS_TITLE });
		expect(result).toBeInTheDocument();
	});
});

describe('the account pages navigation', () => {
	const ACCOUNT_PAGE_LABELS = [MY_TICKETS_LABEL, MY_ORDERS_LABEL, MY_ACCOUNT_LABEL];

	const renderOrdersPage = () => {
		server.use(
			loggedInAs(customer),
			http.get(apiUrl(`/api/v1/orders/users/${customer.id}`), () => HttpResponse.json(pageOf([]))),
		);
		return renderApp(ORDERS_PATH);
	};

	const linkNames = (navName: string) =>
		within(screen.getByRole('navigation', { name: navName }))
			.getAllByRole('link')
			.map(link => link.textContent);

	it('lists every account page, the current one included', async () => {
		renderOrdersPage();
		await screen.findByText(NO_ORDERS_TITLE);

		const result = linkNames(ACCOUNT_NAV_LABEL);

		expect(result).toEqual(ACCOUNT_PAGE_LABELS);
	});

	it('marks the current page', async () => {
		renderOrdersPage();
		await screen.findByText(NO_ORDERS_TITLE);

		const nav = within(screen.getByRole('navigation', { name: ACCOUNT_NAV_LABEL }));
		const result = nav.getByRole('link', { current: 'page' });

		expect(result).toHaveTextContent(MY_ORDERS_LABEL);
	});

	it('offers every account page in the hamburger menu', async () => {
		const app = renderOrdersPage();

		await app.user.click(await screen.findByRole('button', { name: OPEN_MENU_LABEL }));

		const result = linkNames(MENU_NAV_LABEL);
		expect(result).toEqual(ACCOUNT_PAGE_LABELS);
	});

	it('offers log out in the hamburger menu', async () => {
		const app = renderOrdersPage();

		await app.user.click(await screen.findByRole('button', { name: OPEN_MENU_LABEL }));

		const menu = within(screen.getByRole('navigation', { name: MENU_NAV_LABEL }));
		const result = menu.getByRole('button', { name: LOG_OUT_LABEL });
		expect(result).toBeVisible();
	});
});
