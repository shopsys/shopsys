import { render } from '@testing-library/react';
import { useCategoryDetailData } from 'components/Pages/CategoryDetail/categoryDetailUtils';
import { useAdvertSeed } from 'components/providers/AdvertSeedProvider';
import { AdvertsQueryDocument } from 'graphql/requests/adverts/queries/AdvertsQuery.generated';
import { CategoryDetailQueryDocument } from 'graphql/requests/categories/queries/CategoryDetailQuery.generated';
import CategoryDetailPage, { getServerSideProps } from 'pages/categories/[categorySlug]';
import type { ComponentProps, PropsWithChildren } from 'react';
import { createClient } from 'urql/createClient';
import { DEFAULT_LOCALE } from 'utils/domain/domainUtils';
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
vi.mock('utils/errors/handleServerSideErrorResponseForFriendlyUrls', () => ({
    handleServerSideErrorResponseForFriendlyUrls: () => undefined,
}));

vi.mock('components/Layout/PageDefer', () => ({ PageDefer: ({ children }: PropsWithChildren) => children }));
vi.mock('components/Layout/CommonLayout', () => ({ CommonLayout: ({ children }: PropsWithChildren) => children }));
vi.mock('components/Pages/CategoryDetail/CategoryDetailContent', () => ({
    CategoryDetailContent: () => <p>{useAdvertSeed()}</p>,
}));
vi.mock('components/Pages/CategoryDetail/categoryDetailUtils', () => ({
    useCategoryDetailData: vi.fn(),
    useHandleDefaultFiltersUpdate: vi.fn(),
}));
vi.mock('utils/queryParams/useCurrentFilterQuery', () => ({ useCurrentFilterQuery: () => null }));
vi.mock('utils/queryParams/useCurrentSortQuery', () => ({ useCurrentSortQuery: () => null }));

describe('category detail SSR prefetch', () => {
    const query = vi.fn();
    let category: { uuid: string } | null;

    const runSsr = () =>
        getServerSideProps({
            redisClient: undefined,
            domainConfig: defaultTestDomainConfig,
            ssrExchange: {},
            t: (key: string) => key,
        })({
            req: { url: '/test-category', headers: {} },
            resolvedUrl: '/test-category',
            query: {},
            locale: DEFAULT_LOCALE,
        });

    const getAdvertsQueryCalls = () => query.mock.calls.filter(([document]) => document === AdvertsQueryDocument);

    beforeEach(() => {
        vi.clearAllMocks();
        category = { uuid: 'test-category' };
        vi.mocked(createClient).mockReturnValue({ query } as unknown as ReturnType<typeof createClient>);
        vi.mocked(prefetchLayoutQueries).mockResolvedValue({ resolvedQueries: [], seoPageSlug: null });
        query.mockImplementation((document) => ({
            toPromise: () => Promise.resolve({ data: document === CategoryDetailQueryDocument ? { category } : {} }),
        }));
    });

    test('prefetches the adverts of the product list for the opened category', async () => {
        await runSsr();

        expect(getAdvertsQueryCalls()).toEqual([
            [AdvertsQueryDocument, { categoryUuid: 'test-category', positionNames: ['productListSecondRow'] }],
        ]);
        expect(buildServerSideProps).toHaveBeenCalledWith(
            expect.objectContaining({ additionalProps: { advertSeed: expect.any(Number) } }),
        );
    });

    test('does not request adverts without a category', async () => {
        category = null;

        await runSsr();

        expect(getAdvertsQueryCalls()).toEqual([]);
    });

    test('adverts on the page use the seed generated on the server', () => {
        vi.mocked(useCategoryDetailData).mockReturnValue({
            categoryData: { name: 'Test category', images: [], products: { totalCount: 1 } },
            isFetchingVisible: false,
        } as unknown as ReturnType<typeof useCategoryDetailData>);
        const pageProps = { advertSeed: 0.25 } as unknown as ComponentProps<typeof CategoryDetailPage>;

        const { container } = render(<CategoryDetailPage {...pageProps} />);

        expect(container).toHaveTextContent('0.25');
    });
});
