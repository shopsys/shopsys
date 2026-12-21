import { render } from '@testing-library/react';
import { ProductsList } from 'components/Blocks/Product/ProductsList/ProductsList';
import { SearchProductsContent } from 'components/Pages/Search/SearchProductsContent';
import { TypeSearchResultsConnectionFragment } from 'graphql/requests/search/fragments/SearchResultsConnectionFragment.generated';
import { GtmProductListNameType } from 'gtm/enums/GtmProductListNameType';
import { useGtmPaginatedProductListViewEvent } from 'gtm/utils/pageReadyEvents/productList/useGtmPaginatedProductListViewEvent';
import { beforeEach, describe, expect, test, vi } from 'vitest';

const testState = vi.hoisted(() => ({ query: {} as Record<string, string> }));

vi.mock('next/router', () => ({
    useRouter: () => ({ query: testState.query }),
}));

vi.mock('components/Blocks/Product/ProductsList/ProductsList', () => ({
    ProductsList: vi.fn(() => null),
}));

vi.mock('components/Blocks/Pagination/Pagination', () => ({
    Pagination: () => null,
}));

vi.mock('gtm/utils/pageReadyEvents/productList/useGtmPaginatedProductListViewEvent', () => ({
    useGtmPaginatedProductListViewEvent: vi.fn(),
}));

vi.mock('utils/i18n/useTranslationWrapper', () => ({
    default: () => ({ t: (key: string) => key }),
}));

const searchProductsData = {
    __typename: 'ProductConnection',
    edges: [],
    totalCount: 1,
    pageInfo: { __typename: 'PageInfo', hasNextPage: false },
    productFilterOptions: { maximalPrice: '100' },
} as unknown as TypeSearchResultsConnectionFragment;

describe('SearchProductsContent', () => {
    beforeEach(() => {
        vi.clearAllMocks();
    });

    test.each([
        ['a new search', {}, GtmProductListNameType.search_results],
        [
            'a search repeated from recent searches',
            { source: 'recentSearch' },
            GtmProductListNameType.search_results_recent_search,
        ],
    ])('reports products of %s under its own list name', (_, query, expectedListName) => {
        testState.query = { q: 'phone', ...query };

        render(
            <SearchProductsContent
                areSearchProductsFetching={false}
                isLoadingMoreSearchProducts={false}
                searchProductsData={searchProductsData}
            />,
        );

        expect(useGtmPaginatedProductListViewEvent).toHaveBeenCalledWith([], expectedListName);
        expect(vi.mocked(ProductsList).mock.calls[0][0]).toMatchObject({ gtmProductListName: expectedListName });
    });
});
