import { renderHook } from '@testing-library/react';
import { useSearchQuery } from 'components/Pages/Search/searchUtils';
import { DEFAULT_PAGE_SIZE } from 'config/constants';
import { SearchQueryDocument } from 'graphql/requests/search/queries/SearchQuery.generated';
import { TypeProductOrderingModeEnum } from 'graphql/types';
import { getServerSideProps } from 'pages/search';
import { CombinedError } from 'urql';
import { createClient } from 'urql/createClient';
import { useCurrentSearchStringQuery } from 'utils/queryParams/useCurrentSearchStringQuery';
import { buildServerSideProps, prefetchLayoutQueries } from 'utils/serverSide/initServerSideProps';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { defaultTestDomainConfig } from 'vitest/helpers/mockPublicConfig';

vi.mock('utils/serverSide/getServerSidePropsWrapper', () => ({
    getServerSidePropsWrapper: (callback: unknown) => callback,
}));
vi.mock('urql/createClient', () => ({ createClient: vi.fn() }));
vi.mock('utils/serverSide/initServerSideProps', () => ({
    prefetchLayoutQueries: vi.fn(),
    buildServerSideProps: vi.fn(),
}));

vi.mock('components/providers/DomainConfigProvider', () => ({
    useDomainConfig: () => defaultTestDomainConfig,
}));
vi.mock('next/router', () => ({ useRouter: () => browserState.router }));
vi.mock('store/useCookiesStore', () => ({
    useCookiesStore: (selector: (state: { userIdentifier: string }) => string) =>
        selector({ userIdentifier: 'user-identifier' }),
}));
vi.mock('urql', async (importOriginal) => ({
    ...(await importOriginal<typeof import('urql')>()),
    useClient: () => browserState.client,
}));

const browserState = vi.hoisted(() => ({
    router: { query: {} as Record<string, string>, replace: vi.fn() },
    client: { query: vi.fn(), readQuery: vi.fn() },
}));

const PARAMETER_UUID = '11111111-1111-4111-8111-111111111111';
const PARAMETER_VALUE_UUID = '22222222-2222-4222-8222-222222222222';

const searchData = { productsSearch: { totalCount: 1 } };

describe('search SSR prefetch', () => {
    const query = vi.fn();

    const runSsr = (searchParams: Record<string, string>, headers: Record<string, string> = {}) =>
        getServerSideProps({
            redisClient: undefined,
            domainConfig: defaultTestDomainConfig,
            ssrExchange: {},
            t: (key: string) => key,
            cookiesStoreState: { userIdentifier: 'user-identifier' },
        })({
            req: { url: `/search?${new URLSearchParams(searchParams)}`, headers },
            query: searchParams,
            resolvedUrl: '/search',
            locale: 'default',
        });

    const mockSearchResponse = (response: { data?: unknown; error?: CombinedError }) =>
        query.mockReturnValue({ toPromise: () => Promise.resolve(response) });

    const getAdditionalProps = () => vi.mocked(buildServerSideProps).mock.lastCall?.[0].additionalProps;

    beforeEach(() => {
        query.mockReset();
        browserState.client.query.mockReset();
        browserState.client.readQuery.mockReset();
        mockSearchResponse({ data: searchData });
        vi.mocked(createClient).mockReturnValue({ query } as unknown as ReturnType<typeof createClient>);
        vi.mocked(prefetchLayoutQueries).mockResolvedValue({ resolvedQueries: [], seoPageSlug: null });
        vi.mocked(buildServerSideProps).mockReset();
        vi.mocked(buildServerSideProps).mockResolvedValue({ props: {} } as any);
    });

    test('prefetches the search from the URL and hands its session ID over to the browser', async () => {
        await runSsr({
            q: 'apple',
            page: '2',
            sort: TypeProductOrderingModeEnum.PriceAsc,
            filter: JSON.stringify({ onlyInStock: true }),
        });

        expect(query).toHaveBeenCalledTimes(1);
        const [document, variables] = query.mock.calls[0];
        expect(document).toBe(SearchQueryDocument);
        expect(variables).toMatchObject({
            search: 'apple',
            userIdentifier: 'user-identifier',
            orderingMode: TypeProductOrderingModeEnum.PriceAsc,
            filter: { onlyInStock: true },
            endCursor: btoa(`arrayconnection:${DEFAULT_PAGE_SIZE - 1}`),
            pageSize: DEFAULT_PAGE_SIZE,
            sessionId: expect.any(String),
        });
        expect(getAdditionalProps()).toEqual({ searchSessionId: variables.sessionId });
    });

    test.each<Record<string, string>>([
        { q: 'apple' },
        { q: ' apple pie ' },
        { q: 'apple', page: '3' },
        { q: 'apple', sort: TypeProductOrderingModeEnum.PriceDesc },
        { q: 'apple', sort: 'invalid' },
        { q: 'apple', filter: JSON.stringify({ onlyInStock: true, minimalPrice: 10 }) },
        {
            q: 'apple',
            filter: JSON.stringify({ parameters: [{ parameter: PARAMETER_UUID, values: [PARAMETER_VALUE_UUID] }] }),
        },
    ])('the browser finds the prefetched search and does not send it again for %j', async (searchParams) => {
        await runSsr(searchParams);
        const [, serverVariables] = query.mock.calls[0];
        browserState.router.query = searchParams;
        browserState.client.readQuery.mockReturnValue({ data: searchData });

        const { result } = renderHook(() => useSearchQuery(useCurrentSearchStringQuery(), serverVariables.sessionId));

        expect(browserState.client.readQuery).toHaveBeenCalledWith(SearchQueryDocument, serverVariables);
        expect(browserState.client.query).not.toHaveBeenCalled();
        expect(result.current).toEqual({ searchData, isSearchPageFetching: false });
    });

    test.each([
        { reason: 'client-side navigation', searchParams: { q: 'apple' }, headers: { 'x-nextjs-data': '1' } },
        { reason: 'an empty search', searchParams: { q: '' }, headers: {} },
        { reason: 'a missing search', searchParams: {}, headers: {} },
    ])('does not prefetch the search for $reason', async ({ searchParams, headers }) => {
        await runSsr(searchParams as Record<string, string>, headers as Record<string, string>);

        expect(query).not.toHaveBeenCalled();
        expect(getAdditionalProps()).toEqual({});
    });

    test('leaves a failed search to the browser', async () => {
        const failedResponse = { error: new CombinedError({ networkError: new Error('timeout') }) };
        mockSearchResponse(failedResponse);

        await runSsr({ q: 'apple' });

        // the search result also decides whether the page is replaced by the maintenance page
        expect(vi.mocked(buildServerSideProps).mock.lastCall?.[0].pageQueryResults).toEqual([failedResponse]);
        expect(getAdditionalProps()).toEqual({});
    });

    test('redirects to the search without filters when filtering by price is not allowed', async () => {
        const priceFilterError = {
            message: 'Filtering by price is not allowed for current user.',
            extensions: { userCode: 'access-denied' },
        };
        mockSearchResponse({ error: new CombinedError({ graphQLErrors: [priceFilterError] }) });

        const result = await runSsr({ q: 'apple & pear', filter: JSON.stringify({ minimalPrice: 10 }) });

        expect(result).toEqual({ redirect: { destination: '/search?q=apple+%26+pear', permanent: false } });
    });
});
