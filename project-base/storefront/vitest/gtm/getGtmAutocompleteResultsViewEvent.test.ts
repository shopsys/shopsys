import { TypeAutocompleteSearchQuery } from 'graphql/requests/search/queries/AutocompleteSearchQuery.generated';
import { GtmEventType } from 'gtm/enums/GtmEventType';
import { getGtmAutocompleteResultsViewEvent } from 'gtm/factories/getGtmAutocompleteResultsViewEvent';
import { describe, expect, test } from 'vitest';

const autocompleteSearchResult = {
    articlesSearch: [
        {
            __typename: 'ArticleSite',
            uuid: '92c929d6-0fc5-4df2-8dbd-b7a94b2d9629',
            name: 'Smart article',
            slug: '/smart-article',
        },
    ],
    brandSearch: [
        {
            __typename: 'Brand',
            uuid: '5b2f4a52-0e1e-4c55-9a0f-6c2a6f0a7d21',
            name: 'Smart brand',
            slug: '/smart-brand',
            mainImage: null,
        },
    ],
    categoriesSearch: {
        __typename: 'CategoryConnection',
        totalCount: 7,
        edges: [
            {
                __typename: 'CategoryEdge',
                node: {
                    __typename: 'Category',
                    uuid: 'd6034ed4-0c54-4f7f-ab98-0f0bff5e4af1',
                    name: 'Smart category',
                    slug: '/smart-category',
                    mainImage: null,
                },
            },
        ],
    },
    productsSearch: {
        __typename: 'ProductConnection',
        totalCount: 23,
        edges: [{ __typename: 'ProductEdge', node: null }],
    },
} satisfies TypeAutocompleteSearchQuery;

describe('getGtmAutocompleteResultsViewEvent', () => {
    test('should count found autocomplete results instead of displayed results', () => {
        const result = getGtmAutocompleteResultsViewEvent(autocompleteSearchResult, 'smart');

        expect(result).toEqual({
            event: GtmEventType.autocomplete_results_view,
            autocompleteResults: {
                keyword: 'smart',
                results: 32,
                sections: {
                    category: 7,
                    product: 23,
                    brand: 1,
                    article: 1,
                },
            },
            _clear: true,
        });
    });

    test('should fall back to displayed results count when found results count is not provided by the search provider', () => {
        const result = getGtmAutocompleteResultsViewEvent(
            {
                ...autocompleteSearchResult,
                categoriesSearch: {
                    ...autocompleteSearchResult.categoriesSearch,
                    totalCount: -1,
                },
                productsSearch: {
                    ...autocompleteSearchResult.productsSearch,
                    totalCount: -1,
                },
            },
            'smart',
        );

        expect(result).toMatchObject({
            autocompleteResults: {
                results: 4,
                sections: {
                    category: 1,
                    product: 1,
                    brand: 1,
                    article: 1,
                },
            },
        });
    });
});
