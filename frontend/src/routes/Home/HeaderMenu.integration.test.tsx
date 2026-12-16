// @vitest-environment jsdom
import { screen, waitFor, within } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { LOG_OUT_LABEL } from '@/features/auth/constants/authText';
import type { AuthUser } from '@/features/auth/types/Auth';
import {
	ADMIN_LABEL,
	CLOSE_MENU_LABEL,
	MENU_NAV_LABEL,
	MY_ACCOUNT_LABEL,
	MY_ORDERS_LABEL,
	MY_TICKETS_LABEL,
	OPEN_MENU_LABEL,
} from '@/shared/constants/navText';
import { HOME_PATH, LOGIN_PATH, ORDERS_PATH } from '@/shared/constants/routes';
import { admin, customer } from '@/test/fixtures';
import { apiUrl, loggedInAs, pageOf, server, setupMockApi } from '@/test/mockApi';
import { renderApp } from '@/test/renderApp';

setupMockApi();

const HTTP_NO_CONTENT = 204;

// jsdom applies no CSS, so the bar for wide screens is in the page too; the tests look inside the menu only.
const menu = () => screen.getByRole('navigation', { name: MENU_NAV_LABEL });

const renderProgramme = (user: AuthUser = customer) => {
	server.use(
		loggedInAs(user),
		http.get(apiUrl('/api/v1/movieScreenings'), () => HttpResponse.json(pageOf([]))),
	);

	return renderApp(HOME_PATH);
};

const openMenu = async (app: ReturnType<typeof renderApp>) =>
	app.user.click(await screen.findByRole('button', { name: OPEN_MENU_LABEL }));

const menuLinkNames = () =>
	within(menu())
		.queryAllByRole('link')
		.map(link => link.textContent);

describe('the menu on narrow screens', () => {
	it('starts closed', async () => {
		renderProgramme();

		const result = await screen.findByRole('button', { name: OPEN_MENU_LABEL });

		expect(result).toHaveAttribute('aria-expanded', 'false');
	});

	it("opens on the button with the user's pages", async () => {
		const app = renderProgramme();

		await openMenu(app);

		const expected = [MY_TICKETS_LABEL, MY_ORDERS_LABEL, MY_ACCOUNT_LABEL];
		expect(menuLinkNames()).toEqual(expected);
	});

	it('marks the button as expanded while open', async () => {
		const app = renderProgramme();

		await openMenu(app);

		const result = screen.getByRole('button', { name: CLOSE_MENU_LABEL });
		expect(result).toHaveAttribute('aria-expanded', 'true');
	});

	it('adds the admin panel for an admin', async () => {
		const app = renderProgramme(admin);
		await screen.findByRole('link', { name: ADMIN_LABEL });

		await openMenu(app);

		expect(menuLinkNames()).toContain(ADMIN_LABEL);
	});

	it('goes to the chosen page', async () => {
		const app = renderProgramme();
		server.use(http.get(apiUrl(`/api/v1/orders/users/${customer.id}`), () => HttpResponse.json(pageOf([]))));
		await openMenu(app);

		await app.user.click(within(menu()).getByRole('link', { name: MY_ORDERS_LABEL }));

		const expected = ORDERS_PATH;
		await waitFor(() => expect(app.pathname()).toBe(expected));
	});

	it('closes again on the same button', async () => {
		const app = renderProgramme();
		await openMenu(app);

		await app.user.click(screen.getByRole('button', { name: CLOSE_MENU_LABEL }));

		expect(menuLinkNames()).toEqual([]);
	});

	it('closes on Escape and puts the focus back on the button', async () => {
		const app = renderProgramme();
		await openMenu(app);
		// Into the menu, onto its first link.
		await app.user.tab();
		expect(within(menu()).getByRole('link', { name: MY_TICKETS_LABEL })).toHaveFocus();

		await app.user.keyboard('{Escape}');

		const result = screen.getByRole('button', { name: OPEN_MENU_LABEL });
		expect(result).toHaveFocus();
	});

	it('closes on a click outside it', async () => {
		const app = renderProgramme();
		await openMenu(app);

		await app.user.click(document.body);

		expect(menuLinkNames()).toEqual([]);
	});

	it('logs out from the menu', async () => {
		const app = renderProgramme();
		server.use(http.post(apiUrl('/api/v1/auth/logout'), () => new HttpResponse(null, { status: HTTP_NO_CONTENT })));
		await openMenu(app);

		await app.user.click(within(menu()).getByRole('button', { name: LOG_OUT_LABEL }));

		const expected = LOGIN_PATH;
		await waitFor(() => expect(app.pathname()).toBe(expected));
	});
});
