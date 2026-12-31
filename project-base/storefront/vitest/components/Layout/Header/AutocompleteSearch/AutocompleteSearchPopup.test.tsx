import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AutocompleteSearchPopup } from 'components/Layout/Header/AutocompleteSearch/AutocompleteSearchPopup';
import { AUTOCOMPLETE_ITEM_SELECTOR } from 'components/Layout/Header/AutocompleteSearch/constants';
import { TIDs } from 'cypress/tids';
import { type TypeAutocompleteFavoritesQuery } from 'graphql/requests/autocomplete/queries/AutocompleteFavoritesQuery.generated';
import { type TypeAutocompleteSearchQuery } from 'graphql/requests/search/queries/AutocompleteSearchQuery.generated';
import { GtmDeleteKeywordType } from 'gtm/enums/GtmDeleteKeywordType';
import { GtmEventType } from 'gtm/enums/GtmEventType';
import { GtmProductListNameType } from 'gtm/enums/GtmProductListNameType';
import { GtmSectionType } from 'gtm/enums/GtmSectionType';
import { onGtmAutocompleteResultClickEventHandler } from 'gtm/handlers/onGtmAutocompleteResultClickEventHandler';
import { onGtmDeleteKeywordEventHandler } from 'gtm/handlers/onGtmDeleteKeywordEventHandler';
import { onGtmProductClickEventHandler } from 'gtm/handlers/onGtmProductClickEventHandler';
import { gtmSafePushEvent } from 'gtm/utils/gtmSafePushEvent';
import type { AnchorHTMLAttributes, MouseEvent } from 'react';
import { createRecentSearchesSlice, type RecentSearchesSlice } from 'store/slices/createRecentSearchesSlice';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { createProduct } from 'vitest/helpers/productFixture';
import { create, useStore } from 'zustand';

const recentSearchesStore = create<RecentSearchesSlice>()(createRecentSearchesSlice);

vi.mock('store/usePersistStore', () => ({
    usePersistStore: (selector: (state: RecentSearchesSlice) => unknown) => useStore(recentSearchesStore, selector),
}));

vi.mock('gtm/handlers/onGtmDeleteKeywordEventHandler', () => ({
    onGtmDeleteKeywordEventHandler: vi.fn(),
}));

vi.mock('gtm/handlers/onGtmAutocompleteResultClickEventHandler', () => ({
    onGtmAutocompleteResultClickEventHandler: vi.fn(),
}));

vi.mock('gtm/handlers/onGtmProductClickEventHandler', () => ({
    onGtmProductClickEventHandler: vi.fn(),
}));

vi.mock('gtm/context/GtmProvider', () => ({
    useGtmContext: () => ({ didPageReadyRun: true, isScriptLoaded: true }),
}));

vi.mock('gtm/utils/gtmSafePushEvent', () => ({
    gtmSafePushEvent: vi.fn(),
}));

// The link keeps the attributes that the components give it, so the tests see which links the arrow keys reach.
vi.mock('components/Basic/ExtendedNextLink/ExtendedNextLink', () => ({
    ExtendedNextLink: ({
        href,
        type,
        onClick,
        children,
        ...linkAttributes
    }: AnchorHTMLAttributes<HTMLAnchorElement> & { type?: string }) => {
        const handleClick = (event: MouseEvent<HTMLAnchorElement>) => {
            event.preventDefault();
            onClick?.(event);
        };

        return (
            <a {...linkAttributes} data-page-type={type} href={href} onClick={handleClick}>
                {children}
            </a>
        );
    },
}));

vi.mock('components/Basic/Image/Image', () => ({
    Image: ({ alt, src }: { alt?: string; src?: string }) => (
        <span aria-label={alt || undefined} data-src={src} data-testid="row-image" role={alt ? 'img' : undefined} />
    ),
}));

vi.mock('components/Blocks/Product/ProductPrice', () => ({
    ProductPrice: () => <span>Product price</span>,
}));

vi.mock('components/Blocks/Product/ProductAvailability', () => ({
    ProductAvailability: () => <span>Product availability</span>,
}));

vi.mock('components/providers/AuthorizationProvider', () => ({
    useAuthorization: () => ({ canSeePrices: true }),
}));

vi.mock('next/router', () => ({ useRouter: () => ({ push: vi.fn() }) }));

vi.mock('components/providers/DomainConfigProvider', () => ({
    useDomainConfig: () => ({ url: 'https://example.com' }),
}));

vi.mock('utils/staticUrls/getInternationalizedStaticUrls', () => ({
    getInternationalizedStaticUrls: (urls: string[]) => urls,
}));

vi.mock('utils/i18n/useTranslationWrapper', () => ({
    default: () => ({
        t: (key: string, options?: Record<string, unknown>) => (options ? `${key} ${JSON.stringify(options)}` : key),
    }),
}));

const emptySearchResults = {
    articlesSearch: [],
    brandSearch: [],
    categoriesSearch: { __typename: 'CategoryConnection', totalCount: 0, edges: [] },
    productsSearch: { __typename: 'ProductConnection', edges: [], totalCount: 0 },
} satisfies TypeAutocompleteSearchQuery;

const searchResults = {
    articlesSearch: [
        { __typename: 'ArticleSite', uuid: 'article', name: 'Shopping guide', slug: '/shopping-guide' },
        { __typename: 'BlogArticle', name: 'Shopping tips', slug: '/shopping-tips' },
    ],
    brandSearch: [{ __typename: 'Brand', name: 'Apple', slug: '/apple' }],
    categoriesSearch: {
        __typename: 'CategoryConnection',
        totalCount: 1,
        edges: [
            {
                __typename: 'CategoryEdge',
                node: { __typename: 'Category', uuid: 'category', name: 'Phones', slug: '/phones' },
            },
        ],
    },
    productsSearch: {
        __typename: 'ProductConnection',
        totalCount: 12,
        edges: ['first-product', 'second-product', 'third-product', 'fourth-product'].map((uuid) => ({
            __typename: 'ProductEdge' as const,
            node: createProduct(uuid),
        })),
    },
} as TypeAutocompleteSearchQuery;

const favoritesData = {
    autocompleteFavorites: {
        __typename: 'AutocompleteFavorites',
        products: [createProduct('favorite-product')],
        categories: [{ __typename: 'Category', uuid: 'tv', name: 'Televisions', slug: '/tv' }],
        brands: [{ __typename: 'Brand', name: 'Sony', slug: '/sony' }],
    },
} as TypeAutocompleteFavoritesQuery;

const getArrowKeyItemNames = () =>
    Array.from(document.querySelectorAll(AUTOCOMPLETE_ITEM_SELECTOR)).map((item) => item.textContent);

const getByTid = (tid: string) => {
    const element = document.querySelector<HTMLElement>(`[data-tid="${tid}"]`);

    if (!element) {
        throw new Error(`Missing element with the TID ${tid}`);
    }

    return element;
};

const createProducts = (count: number) =>
    Array.from({ length: count }, (_, index) => createProduct(`product-${index + 1}`));

const searchResultsWithSixProducts = {
    ...searchResults,
    productsSearch: {
        __typename: 'ProductConnection',
        totalCount: 13,
        edges: createProducts(6).map((product) => ({ __typename: 'ProductEdge', node: product })),
    },
} as TypeAutocompleteSearchQuery;

const favoritesDataWithSixTips = {
    autocompleteFavorites: { ...favoritesData.autocompleteFavorites, products: createProducts(6) },
} as TypeAutocompleteFavoritesQuery;

type PopupProps = Partial<Parameters<typeof AutocompleteSearchPopup>[0]>;

const renderPopup = (props: PopupProps = {}) =>
    render(
        <AutocompleteSearchPopup
            areAutocompleteSearchDataFetching={false}
            areFavoritesLoading={false}
            autocompleteSearchQueryValue="apple"
            autocompleteSearchResults={searchResults}
            favoritesData={favoritesData}
            isDesktop
            recentSearches={[]}
            shouldFocusFirstResult={false}
            showFavorites={false}
            onClosePopupCallback={vi.fn()}
            onFocusFirstResult={vi.fn()}
            onRecentSearch={vi.fn()}
            onRecentSearchesRemoved={vi.fn()}
            onSearch={vi.fn()}
            {...props}
        />,
    );

describe('AutocompleteSearchPopup', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        recentSearchesStore.setState({ recentSearches: [] });
    });

    test('offers the results to the arrow keys from the products through the categories, brands and articles', () => {
        renderPopup();

        expect(getArrowKeyItemNames()).toEqual([
            expect.stringContaining('first-product'),
            expect.stringContaining('second-product'),
            expect.stringContaining('third-product'),
            expect.stringContaining('fourth-product'),
            'Phones',
            'Apple',
            'Shopping guide',
            'Shopping tips',
        ]);
    });

    test('lists categories, brands and articles after the products and keeps their analytics', async () => {
        const user = userEvent.setup();
        const onClosePopupCallback = vi.fn();
        renderPopup({ onClosePopupCallback });

        const sectionNames = screen.getAllByRole('heading').map((heading) => heading.textContent);
        expect(sectionNames).toEqual(['Products (12)', 'Categories', 'Brands', 'Articles']);
        expect(screen.getByRole('link', { name: 'Shopping guide' })).toHaveAttribute('data-page-type', 'article');
        expect(screen.getByRole('link', { name: 'Shopping tips' })).toHaveAttribute('data-page-type', 'blogArticle');

        await user.click(screen.getByRole('link', { name: 'Shopping tips' }));
        await user.click(screen.getByRole('link', { name: 'Phones' }));

        expect(onGtmAutocompleteResultClickEventHandler).toHaveBeenNthCalledWith(
            1,
            'apple',
            GtmSectionType.article,
            'Shopping tips',
        );
        expect(onGtmAutocompleteResultClickEventHandler).toHaveBeenNthCalledWith(
            2,
            'apple',
            GtmSectionType.category,
            'Phones',
        );
        expect(onClosePopupCallback).toHaveBeenCalledTimes(2);
    });

    test('names the products without the total when the search does not know it', () => {
        renderPopup({
            autocompleteSearchResults: {
                ...searchResults,
                productsSearch: { ...searchResults.productsSearch, totalCount: -1 },
            },
        });

        expect(screen.getByRole('heading', { name: 'Products' })).toBeInTheDocument();
    });

    test.each([
        ['found products', 'phone', 3, {}, GtmProductListNameType.autocomplete_search_results],
        ['found products', 'desktop', 5, {}, GtmProductListNameType.autocomplete_search_results],
        ['tips', 'phone', 3, { showFavorites: true }, GtmProductListNameType.autocomplete_favorites],
        ['tips', 'desktop', 5, { showFavorites: true }, GtmProductListNameType.autocomplete_favorites],
    ])('shows and reports the same %s on a %s', (_, device, expectedProductCount, props, expectedListName) => {
        renderPopup({
            autocompleteSearchResults: searchResultsWithSixProducts,
            favoritesData: favoritesDataWithSixTips,
            isDesktop: device === 'desktop',
            ...props,
        });

        const expectedProducts = createProducts(expectedProductCount).map(({ fullName }) =>
            expect.objectContaining({ name: fullName }),
        );
        expect(screen.getAllByRole('link', { name: /product-/ })).toHaveLength(expectedProductCount);
        expect(gtmSafePushEvent).toHaveBeenCalledExactlyOnceWith(
            expect.objectContaining({
                event: GtmEventType.product_list_view,
                ecommerce: expect.objectContaining({ listName: expectedListName, products: expectedProducts }),
            }),
        );
    });

    test('tracks a product click', async () => {
        const user = userEvent.setup();
        const onClosePopupCallback = vi.fn();
        renderPopup({ onClosePopupCallback });

        await user.click(screen.getByRole('link', { name: /second-product/ }));

        expect(onGtmProductClickEventHandler).toHaveBeenCalledWith(
            expect.objectContaining({ uuid: 'second-product' }),
            GtmProductListNameType.autocomplete_search_results,
            1,
            'https://example.com',
            false,
        );
        expect(onGtmAutocompleteResultClickEventHandler).toHaveBeenCalledWith(
            'apple',
            GtmSectionType.product,
            'second-product',
        );
        expect(onClosePopupCallback).toHaveBeenCalledOnce();
    });

    test.each([
        ['desktop', true],
        ['phone', false],
    ])('leads to all results of the search through the shared search action on a %s', async (_, isDesktop) => {
        const user = userEvent.setup();
        const onSearch = vi.fn();
        renderPopup({ onSearch, isDesktop, autocompleteSearchQueryValue: 'apple & pear' });

        const allResultsLink = screen.getByRole('link', { name: 'View all results' });
        expect(allResultsLink).toHaveAttribute('href', '/search?q=apple%20%26%20pear');

        await user.click(allResultsLink);

        expect(onSearch).toHaveBeenCalledExactlyOnceWith('apple & pear');
    });

    test('highlights the searched text in the results', () => {
        renderPopup({ autocompleteSearchQueryValue: 'app' });

        const highlightedText = within(screen.getByRole('link', { name: 'Apple' })).getByText('App');
        expect(highlightedText.tagName).toBe('MARK');
    });

    test('does not highlight the searched text in the recommendations', () => {
        renderPopup({ autocompleteSearchQueryValue: 'fav', autocompleteSearchResults: emptySearchResults });

        expect(screen.getByRole('link', { name: /favorite-product/ })).toBeInTheDocument();
        expect(document.querySelector('mark')).not.toBeInTheDocument();
    });

    test('offers the favorites of the empty field under the band when the query found nothing', () => {
        renderPopup({ autocompleteSearchQueryValue: 'xyzqwe', autocompleteSearchResults: emptySearchResults });

        const noResultsBand = screen.getByRole('status');
        expect(noResultsBand).toHaveTextContent('No results for "{{searchString}}" {"searchString":"xyzqwe"}');
        expect(noResultsBand).toHaveTextContent('Check the spelling or try a more general term. Or try these instead:');

        const favorites = getByTid(TIDs.layout_header_search_autocomplete_popup_favorites);
        expect(
            within(favorites)
                .getAllByRole('heading')
                .map((heading) => heading.textContent),
        ).toEqual(['Our tips', 'Popular categories', 'Popular brands']);
        expect(getArrowKeyItemNames()).toEqual([expect.stringContaining('favorite-product'), 'Televisions', 'Sony']);
        expect(screen.queryByRole('link', { name: /View all/ })).not.toBeInTheDocument();
    });

    test('does not hand over to the favorites when the administrator set none', () => {
        renderPopup({
            autocompleteSearchQueryValue: 'xyzqwe',
            autocompleteSearchResults: emptySearchResults,
            favoritesData: undefined,
        });

        expect(screen.getByRole('status')).toHaveTextContent(/Check the spelling or try a more general term\.$/);
        expect(document.querySelector(AUTOCOMPLETE_ITEM_SELECTOR)).not.toBeInTheDocument();
    });

    const noProductsResults: TypeAutocompleteSearchQuery = {
        ...searchResults,
        productsSearch: emptySearchResults.productsSearch,
    };

    test('offers the tips under the band and the other results beside them when the query found no products', async () => {
        const user = userEvent.setup();
        const onClosePopupCallback = vi.fn();
        renderPopup({ autocompleteSearchResults: noProductsResults, onClosePopupCallback });

        const noProductsBand = screen.getByRole('status');
        expect(noProductsBand).toHaveTextContent('No products for "{{searchString}}" {"searchString":"apple"}');
        expect(noProductsBand).toHaveTextContent('Take a look at the other results, or try our tips:');
        expect(screen.getAllByRole('heading').map((heading) => heading.textContent)).toEqual([
            'Our tips',
            'Categories',
            'Brands',
            'Articles',
        ]);
        expect(screen.getByRole('link', { name: 'View all results' })).toBeInTheDocument();

        await user.click(screen.getByRole('link', { name: /favorite-product/ }));

        expect(onGtmProductClickEventHandler).toHaveBeenCalledWith(
            expect.objectContaining({ uuid: 'favorite-product' }),
            GtmProductListNameType.autocomplete_favorites,
            0,
            'https://example.com',
            false,
        );
        expect(onClosePopupCallback).toHaveBeenCalledOnce();
    });

    test('neither offers nor reports the tips on a phone, which has no room for them', () => {
        renderPopup({ autocompleteSearchResults: noProductsResults, isDesktop: false });

        expect(screen.getByRole('status')).toHaveTextContent(/Take a look at the other results\.$/);
        expect(screen.queryByRole('heading', { name: 'Our tips' })).not.toBeInTheDocument();
        expect(gtmSafePushEvent).not.toHaveBeenCalled();
    });

    test('does not promise the tips when the administrator set none', () => {
        renderPopup({ autocompleteSearchResults: noProductsResults, favoritesData: undefined });

        expect(screen.getByRole('status')).toHaveTextContent('No products for "{{searchString}}"');
        expect(screen.queryByText(/try our tips/)).not.toBeInTheDocument();
        expect(screen.queryByRole('heading', { name: 'Our tips' })).not.toBeInTheDocument();
    });

    test('shows the favorites for an empty field and closes the popup when one is opened', async () => {
        const user = userEvent.setup();
        const onClosePopupCallback = vi.fn();
        renderPopup({ showFavorites: true, autocompleteSearchResults: undefined, onClosePopupCallback });

        expect(screen.queryByRole('status')).not.toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'Televisions' })).toBeInTheDocument();
        expect(screen.getByRole('link', { name: 'Sony' })).toBeInTheDocument();

        await user.click(screen.getByRole('link', { name: /favorite-product/ }));

        expect(onGtmProductClickEventHandler).toHaveBeenCalledWith(
            expect.objectContaining({ uuid: 'favorite-product' }),
            GtmProductListNameType.autocomplete_favorites,
            0,
            'https://example.com',
            false,
        );
        expect(onGtmAutocompleteResultClickEventHandler).not.toHaveBeenCalled();
        expect(onClosePopupCallback).toHaveBeenCalledOnce();
    });

    test('highlights the first of the tips', () => {
        const favoritesWithMoreTips = {
            autocompleteFavorites: {
                ...favoritesData.autocompleteFavorites,
                products: [createProduct('top-pick'), createProduct('other-tip')],
            },
        } as TypeAutocompleteFavoritesQuery;

        renderPopup({
            showFavorites: true,
            autocompleteSearchResults: undefined,
            favoritesData: favoritesWithMoreTips,
        });

        expect(within(screen.getByRole('link', { name: /top-pick/ })).getByText('Top pick')).toBeInTheDocument();
        expect(within(screen.getByRole('link', { name: /other-tip/ })).queryByText('Top pick')).not.toBeInTheDocument();
    });

    test.each([
        ['an empty field', { showFavorites: true, autocompleteSearchResults: undefined }, 5],
        [
            'the recent searches',
            { showFavorites: true, autocompleteSearchResults: undefined, recentSearches: ['phone'] },
            3,
        ],
        ['the message about no results', { autocompleteSearchResults: emptySearchResults }, 3],
        ['the message about no products', { autocompleteSearchResults: noProductsResults }, 3],
    ])('limits the number of tips by the room left by %s', (_, props, expectedTipsCount) => {
        renderPopup({
            ...props,
            favoritesData: {
                autocompleteFavorites: {
                    ...favoritesData.autocompleteFavorites,
                    products: ['1', '2', '3', '4', '5'].map((number) => createProduct(`tip-${number}`)),
                },
            } as TypeAutocompleteFavoritesQuery,
        });

        expect(screen.getAllByRole('link', { name: /tip-/ })).toHaveLength(expectedTipsCount);
    });

    test('holds the place of the recommendations under the recent searches until they load', () => {
        renderPopup({ favoritesData: undefined, areFavoritesLoading: true, recentSearches: ['phone'] });

        expect(screen.getByRole('button', { name: 'phone' })).toBeInTheDocument();
        expect(screen.getAllByRole('status')).not.toHaveLength(0);
    });

    test('shows only the recent searches when no recommendations are configured', () => {
        renderPopup({ favoritesData: undefined, recentSearches: ['phone'] });

        expect(screen.getByRole('button', { name: 'phone' })).toBeInTheDocument();
        expect(screen.queryByRole('status')).not.toBeInTheDocument();
    });

    test('does not highlight a found product', () => {
        renderPopup();

        expect(screen.getByRole('link', { name: /first-product/ })).toBeInTheDocument();
        expect(screen.queryByText('Top pick')).not.toBeInTheDocument();
    });

    test('does not highlight a single tip', () => {
        renderPopup({ showFavorites: true, autocompleteSearchResults: undefined });
        expect(screen.getByRole('link', { name: /favorite-product/ })).toBeInTheDocument();
        expect(screen.queryByText('Top pick')).not.toBeInTheDocument();
    });

    test('closes on Escape', async () => {
        const user = userEvent.setup();
        const onClosePopupCallback = vi.fn();
        renderPopup({ onClosePopupCallback });

        await user.keyboard('{Escape}');

        expect(onClosePopupCallback).toHaveBeenCalledOnce();
    });

    const renderRecentSearches = (onRecentSearch = vi.fn(), onRecentSearchesRemoved = vi.fn()) => {
        recentSearchesStore.setState({ recentSearches: ['phone', 'laptop'] });

        renderPopup({
            autocompleteSearchQueryValue: '',
            autocompleteSearchResults: undefined,
            favoritesData: undefined,
            recentSearches: ['phone', 'laptop'],
            onRecentSearch,
            onRecentSearchesRemoved,
        });
    };

    test('searches a recent query again through the recent search action', async () => {
        const user = userEvent.setup();
        const onRecentSearch = vi.fn();
        renderRecentSearches(onRecentSearch);

        expect(screen.getByText('Recent searches')).toBeInTheDocument();
        expect(screen.queryByRole('status')).not.toBeInTheDocument();

        await user.click(screen.getByRole('button', { name: 'phone' }));

        expect(onRecentSearch).toHaveBeenCalledExactlyOnceWith('phone');
        expect(onGtmAutocompleteResultClickEventHandler).toHaveBeenCalledExactlyOnceWith(
            'phone',
            GtmSectionType.recentSearch,
            'phone',
        );
    });

    test('offers the recent queries to the arrow keys without the buttons that remove them', () => {
        renderRecentSearches();

        const arrowKeyItems = Array.from(document.querySelectorAll(AUTOCOMPLETE_ITEM_SELECTOR));

        expect(arrowKeyItems).toEqual([
            screen.getByRole('button', { name: 'phone' }),
            screen.getByRole('button', { name: 'laptop' }),
        ]);
    });

    test('removes one recent query and reports it as a deleted keyword', async () => {
        const user = userEvent.setup();
        const onRecentSearchesRemoved = vi.fn();
        renderRecentSearches(vi.fn(), onRecentSearchesRemoved);

        const [removePhoneButton] = screen.getAllByRole('button', {
            name: /Remove \{\{ query \}\} from recent searches/,
        });
        await user.click(removePhoneButton);

        expect(recentSearchesStore.getState().recentSearches).toEqual(['laptop']);
        expect(onGtmDeleteKeywordEventHandler).toHaveBeenCalledExactlyOnceWith(
            GtmDeleteKeywordType.autocomplete,
            'phone',
        );
        expect(onRecentSearchesRemoved).toHaveBeenCalledOnce();
    });

    test('clears all recent queries and reports each of them as a deleted keyword', async () => {
        const user = userEvent.setup();
        const onRecentSearchesRemoved = vi.fn();
        renderRecentSearches(vi.fn(), onRecentSearchesRemoved);

        await user.click(screen.getByRole('button', { name: 'Clear all' }));

        expect(recentSearchesStore.getState().recentSearches).toEqual([]);
        expect(onGtmDeleteKeywordEventHandler).toHaveBeenCalledTimes(2);
        expect(onGtmDeleteKeywordEventHandler).toHaveBeenNthCalledWith(1, GtmDeleteKeywordType.autocomplete, 'phone');
        expect(onGtmDeleteKeywordEventHandler).toHaveBeenNthCalledWith(2, GtmDeleteKeywordType.autocomplete, 'laptop');
        expect(onRecentSearchesRemoved).toHaveBeenCalledOnce();
    });
});
