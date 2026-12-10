// @vitest-environment jsdom
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import { useDeleteScreeningMutation } from '@/features/admin/api/mutations/useDeleteScreeningMutation';
import { getResponseStatus } from '@/shared/utils/httpErrors';
import { screening } from '@/test/fixtures';
import { apiUrl, pageOf, server, setupMockApi } from '@/test/mockApi';
import { renderQueryHook } from '@/test/renderQueryHook';

setupMockApi();

const HTTP_NO_CONTENT = 204;
const HTTP_CONFLICT = 409;

const screeningsKey = ['movieScreenings', { page: 1, pageSize: 12 }];
const screeningUrl = apiUrl(`/api/v1/movieScreenings/${screening.id}`);

describe('useDeleteScreeningMutation', () => {
	it('marks the screening lists as out of date after deleting', async () => {
		server.use(http.delete(screeningUrl, () => new HttpResponse(null, { status: HTTP_NO_CONTENT })));
		const { result, queryClient } = renderQueryHook(() => useDeleteScreeningMutation());
		queryClient.setQueryData(screeningsKey, pageOf([screening]));

		await result.current.mutateAsync(screening.id);

		const isScreeningListOutOfDate = queryClient.getQueryState(screeningsKey)?.isInvalidated;
		expect(isScreeningListOutOfDate).toBe(true);
	});

	it('passes on the 409 when the screening has tickets, leaving the lists as they are', async () => {
		server.use(http.delete(screeningUrl, () => new HttpResponse(null, { status: HTTP_CONFLICT })));
		const { result, queryClient } = renderQueryHook(() => useDeleteScreeningMutation());
		queryClient.setQueryData(screeningsKey, pageOf([screening]));

		const error = await result.current.mutateAsync(screening.id).catch((caught: unknown) => caught);

		const expected = { status: HTTP_CONFLICT, isScreeningListOutOfDate: false };
		expect({
			status: getResponseStatus(error),
			isScreeningListOutOfDate: queryClient.getQueryState(screeningsKey)?.isInvalidated,
		}).toEqual(expected);
	});
});
