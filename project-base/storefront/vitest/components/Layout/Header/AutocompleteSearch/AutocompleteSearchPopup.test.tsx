import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AutocompleteSearchPopup } from 'components/Layout/Header/AutocompleteSearch/AutocompleteSearchPopup';
import { AUTOCOMPLETE_ITEM_SELECTOR } from 'components/Layout/Header/AutocompleteSearch/constants';
import { TIDs } from 'cypress/tids';
import { type TypeAutocompleteFavoritesQuery } from 'graphql/requests/autocomplete/queries/AutocompleteFavoritesQuery.generated';
import { type TypeAutocompleteSearchQuery } from 'graphql/requests/search/queries/AutocompleteSearchQuery.generated';
import { GtmDeleteKeywordType } from 'gtm/enums/GtmDeleteKeywordType';
import { GtmProductListNameType } from 'gtm/enums/GtmProductListNameType';
import { GtmSectionType } from 'gtm/enums/GtmSectionType';
import { onGtmAutocompleteResultClickEventHandler } from 'gtm/handlers/onGtmAutocompleteResultClickEventHandler';
import { onGtmDeleteKeywordEventHandler } from 'gtm/handlers/onGtmDeleteKeywordEventHandler';
import { onGtmProductClickEventHandler } from 'gtm/handlers/onGtmProductClickEventHandler';
import { useGtmSliderProductListViewEvent } from 'gtm/utils/pageReadyEvents/productList/useGtmSliderProductListViewEvent';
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

vi.mock('gtm/utils/pageReadyEvents/productList/useGtmSliderProductListViewEvent', () => ({
    useGtmSliderProductListViewEvent: vi.fn(),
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

const image = { __typename: 'Image', name: null, url: 'https://example.com/image.png' } as const;

const searchResults = {
    articlesSearch: [
        { __typename: 'ArticleSite', uuid: 'article', name: 'Shopping guide', slug: '/shopping-guide' },
        { __typename: 'BlogArticle', name: 'Shopping tips', slug: '/shopping-tips', mainImage: image },
    ],
    brandSearch: [{ __typename: 'Brand', uuid: 'brand', name: 'Apple', slug: '/apple', mainImage: null }],
    categoriesSearch: {
        __typename: 'CategoryConnection',
        totalCount: 1,
        edges: [
            {
                __typename: 'CategoryEdge',
                node: { __typename: 'Category', uuid: 'category', name: 'Phones', slug: '/phones', mainImage: image },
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
        categories: [{ __typename: 'Category', uuid: 'tv', name: 'Televisions', slug: '/tv', mainImage: null }],
        brands: [{ __typename: 'Brand', uuid: 'sony', name: 'Sony', slug: '/sony', mainImage: null }],
    },
} as TypeAutocompleteFavoritesQuery;

const getArrowKeyItemNames = () =>
    Array.from(document.querySelectorAll(AUTOCOMPLETE_ITEM_SELECTOR)).map(
        (item) => item.textContent || item.querySelector('[role="img"]')?.getAttribute('aria-label'),
    );

const getByTid = (tid: string) => {
    const element = document.querySelector<HTMLElement>(`[data-tid="${tid}"]`);

    if (!element) {
        throw new Error(`Missing element with the TID ${tid}`);
    }

    return element;
};

type PopupProps = Partial<Parameters<typeof AutocompleteSearchPopup>[0]>;

const renderPopup = (props: PopupProps = {}) =>
    render(
        <AutocompleteSearchPopup
            areAutocompleteSearchDataFetching={false}
            autocompleteSearchQueryValue="apple"
            autocompleteSearchResults={searchResults}
            favoritesData={favoritesData}
            isDesktop
            recentSearches={[]}
            showFavorites={false}
            onClosePopupCallback={vi.fn()}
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

    test('offers the results to the arrow keys from the left column through the products to the link to all results', () => {
        renderPopup();

        expect(getArrowKeyItemNames()).toEqual([
            'Phones',
            'Apple',
            'Shopping guide',
            'Shopping tips',
            expect.stringContaining('first-product'),
            expect.stringContaining('second-product'),
            expect.stringContaining('third-product'),
            expect.stringContaining('fourth-product'),
            'View all results',
        ]);
    });

    test('lists categories, brands and articles as rows before the products and keeps their analytics', async () => {
        const user = userEvent.setup();
        const onClosePopupCallback = vi.fn();
        renderPopup({ onClosePopupCallback });

        const sectionNames = screen.getAllByRole('heading').map((heading) => heading.textContent);
        expect(sectionNames).toEqual(['Categories', 'Brands', 'Articles', 'Products · 12']);
        expect(screen.getByRole('link', { name: 'Shopping guide' })).toHaveAttribute('data-page-type', 'article');
        expect(screen.getByRole('link', { name: 'Shopping tips' })).toHaveAttribute('data-page-type', 'blogArticle');
        expect(within(screen.getByRole('link', { name: 'Phones' })).getByTestId('row-image')).toHaveAttribute(
            'data-src',
            image.url,
        );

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

    test('shows the first three products on a phone and tracks a product click', async () => {
        const user = userEvent.setup();
        const onClosePopupCallback = vi.fn();
        renderPopup({ onClosePopupCallback });

        const productRows = within(getByTid(TIDs.layout_header_search_autocomplete_popup_products)).getAllByRole(
            'listitem',
        );
        const rowsHiddenOnPhone = productRows.filter((row) => row.classList.contains('hidden'));
        expect(productRows).toHaveLength(4);
        expect(rowsHiddenOnPhone).toEqual([productRows[3]]);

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

    test('leads to all results of the search through the shared search action', async () => {
        const user = userEvent.setup();
        const onSearch = vi.fn();
        renderPopup({ onSearch, autocompleteSearchQueryValue: 'apple & pear' });

        const allResultsLink = screen.getByRole('link', { name: 'View all results' });
        expect(allResultsLink).toHaveAttribute('href', '/search?q=apple%20%26%20pear');

        await user.click(allResultsLink);

        expect(onSearch).toHaveBeenCalledExactlyOnceWith('apple & pear');
    });

    test('does not show the number of products when the search does not know it', () => {
        renderPopup({
            autocompleteSearchResults: {
                ...searchResults,
                productsSearch: { ...searchResults.productsSearch, totalCount: -1 },
            },
        });

        expect(screen.getByRole('heading', { name: 'Products' })).toBeInTheDocument();
    });

    test('shows the logo of a brand instead of its name and the name when the logo is missing', () => {
        const [brandWithoutLogo] = searchResults.brandSearch;
        const brandWithLogo = { ...brandWithoutLogo, uuid: 'sony', name: 'Sony', slug: '/sony', mainImage: image };
        renderPopup({
            autocompleteSearchResults: { ...searchResults, brandSearch: [brandWithoutLogo, brandWithLogo] },
        });

        const brandLinkWithLogo = screen.getByRole('link', { name: 'Sony' });
        expect(within(brandLinkWithLogo).getByRole('img', { name: 'Sony' })).toHaveAttribute('data-src', image.url);
        expect(brandLinkWithLogo).toHaveTextContent(/^$/);

        const brandLinkWithoutLogo = screen.getByRole('link', { name: 'Apple' });
        expect(brandLinkWithoutLogo).toHaveTextContent('Apple');
        expect(within(brandLinkWithoutLogo).queryByTestId('row-image')).not.toBeInTheDocument();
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
        ).toEqual(['Popular categories', 'Popular brands', 'Our tips']);
        expect(getArrowKeyItemNames()).toEqual(['Televisions', 'Sony', expect.stringContaining('favorite-product')]);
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

    test('offers the tips under the band beside the other results when the query found no products', async () => {
        const user = userEvent.setup();
        const onClosePopupCallback = vi.fn();
        renderPopup({ autocompleteSearchResults: noProductsResults, onClosePopupCallback });

        const noProductsBand = screen.getByRole('status');
        expect(noProductsBand).toHaveTextContent('No products for "{{searchString}}" {"searchString":"apple"}');
        expect(noProductsBand).toHaveTextContent('Take a look at the other results, or try our tips:');
        expect(screen.getAllByRole('heading').map((heading) => heading.textContent)).toEqual([
            'Categories',
            'Brands',
            'Articles',
            'Our tips',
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
        expect(useGtmSliderProductListViewEvent).not.toHaveBeenCalled();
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
