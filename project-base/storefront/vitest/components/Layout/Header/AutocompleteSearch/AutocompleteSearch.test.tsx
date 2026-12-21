import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AutocompleteSearch } from 'components/Layout/Header/AutocompleteSearch/AutocompleteSearch';
import { CookiesStoreProvider } from 'components/providers/CookiesStoreProvider';
import {
    type TypeAutocompleteFavoritesQuery,
    useAutocompleteFavoritesQuery,
} from 'graphql/requests/autocomplete/queries/AutocompleteFavoritesQuery.generated';
import { createRecentSearchesSlice, type RecentSearchesSlice } from 'store/slices/createRecentSearchesSlice';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { createProduct } from 'vitest/helpers/productFixture';
import { create, useStore } from 'zustand';

const mockRouterPush = vi.fn();
const recentSearchesStore = create<RecentSearchesSlice>()(createRecentSearchesSlice);

vi.mock('store/usePersistStore', () => ({
    usePersistStore: (selector: (state: RecentSearchesSlice) => unknown) => useStore(recentSearchesStore, selector),
}));

vi.mock('graphql/requests/autocomplete/queries/AutocompleteFavoritesQuery.generated', () => ({
    useAutocompleteFavoritesQuery: vi.fn(),
}));

vi.mock('graphql/requests/search/queries/AutocompleteSearchQuery.generated', () => ({
    useAutocompleteSearchQuery: () => [{ fetching: false }],
}));

type AutocompleteSearchPopupMockProps = {
    showFavorites: boolean;
    recentSearches: string[];
    onRecentSearch: (query: string) => void;
};

// The popup stub is created inside the hoisted mock factory, because the component module calls dynamic() on import.
vi.mock('next/dynamic', () => ({
    default:
        () =>
        ({ showFavorites, recentSearches, onRecentSearch }: AutocompleteSearchPopupMockProps) => (
            <div data-testid="autocomplete-popup">
                {recentSearches.length > 0 && `Recent searches: ${recentSearches.join(', ')}`}
                {recentSearches.map((recentSearch) => (
                    <button key={recentSearch} type="button" onClick={() => onRecentSearch(recentSearch)}>
                        {recentSearch}
                    </button>
                ))}
                {showFavorites && 'Favorites'}
                {!showFavorites && recentSearches.length === 0 && 'Search results'}
            </div>
        ),
}));

vi.mock('next/router', () => ({
    useRouter: () => ({ push: mockRouterPush }),
}));

vi.mock('components/providers/DomainConfigProvider', () => ({
    useDomainConfig: () => ({ url: 'https://example.com' }),
}));

vi.mock('utils/staticUrls/getInternationalizedStaticUrls', () => ({
    getInternationalizedStaticUrls: (urls: string[]) => urls,
}));

vi.mock('utils/i18n/useTranslationWrapper', () => ({
    default: () => ({ t: (key: string) => key }),
}));

vi.mock('gtm/utils/pageReadyEvents/useGtmAutocompleteResultsViewEvent', () => ({
    useGtmAutocompleteResultsViewEvent: vi.fn(),
}));

const emptyFavorites = {
    products: [],
    categories: [],
    brands: [],
} satisfies TypeAutocompleteFavoritesQuery['autocompleteFavorites'];

const mockFavorites = (autocompleteFavorites: TypeAutocompleteFavoritesQuery['autocompleteFavorites']) => {
    vi.mocked(useAutocompleteFavoritesQuery).mockReturnValue([
        { data: { autocompleteFavorites }, fetching: false, stale: false, hasNext: false },
        vi.fn(),
    ]);
};

describe('AutocompleteSearch popup visibility', () => {
    beforeEach(() => {
        mockFavorites(emptyFavorites);
        mockRouterPush.mockClear();
        recentSearchesStore.setState({ recentSearches: [] });
    });

    test('does not open an empty recommendations panel on mobile mount or input click', async () => {
        const user = userEvent.setup();
        render(<AutocompleteSearch shouldOpenPopupOnMount shouldRenderResultsOverlay={false} />, {
            wrapper: CookiesStoreProvider,
        });

        expect(screen.queryByTestId('autocomplete-popup')).not.toBeInTheDocument();

        await user.click(screen.getByRole('searchbox'));

        expect(screen.queryByTestId('autocomplete-popup')).not.toBeInTheDocument();
    });

    test.each([
        ['products', { ...emptyFavorites, products: [createProduct('recommended-product')] }],
        [
            'categories',
            {
                ...emptyFavorites,
                categories: [{ __typename: 'Category', uuid: 'category', name: 'Electronics', slug: '/electronics' }],
            },
        ],
        ['brands', { ...emptyFavorites, brands: [{ __typename: 'Brand', name: 'Apple', slug: '/apple' }] }],
    ] satisfies [string, TypeAutocompleteFavoritesQuery['autocompleteFavorites']][])(
        'opens recommendations on mobile when only %s are configured',
        async (_, favorites) => {
            mockFavorites(favorites);
            render(<AutocompleteSearch shouldOpenPopupOnMount shouldRenderResultsOverlay={false} />, {
                wrapper: CookiesStoreProvider,
            });

            expect(await screen.findByTestId('autocomplete-popup')).toHaveTextContent('Favorites');
        },
    );

    test('opens search results without recommendations and hides the panel after clearing the query', async () => {
        const user = userEvent.setup();
        render(<AutocompleteSearch shouldOpenPopupOnMount shouldRenderResultsOverlay={false} />, {
            wrapper: CookiesStoreProvider,
        });
        const input = screen.getByRole('searchbox');
        expect(input).toHaveValue('');
        expect(screen.queryByTestId('autocomplete-popup')).not.toBeInTheDocument();

        await user.type(input, 'apple');

        expect(await screen.findByTestId('autocomplete-popup')).toHaveTextContent('Search results');

        await user.click(screen.getByRole('button', { name: 'Clear search input' }));

        expect(input).toHaveValue('');
        expect(screen.queryByTestId('autocomplete-popup')).not.toBeInTheDocument();
    });

    test('opens recent searches without recommendations and hides them as soon as the user types', async () => {
        const user = userEvent.setup();
        recentSearchesStore.setState({ recentSearches: ['phone'] });
        render(<AutocompleteSearch shouldRenderResultsOverlay={false} />, { wrapper: CookiesStoreProvider });

        await user.click(screen.getByRole('searchbox'));

        expect(await screen.findByTestId('autocomplete-popup')).toHaveTextContent('Recent searches: phone');

        await user.type(screen.getByRole('searchbox'), 'a');

        expect(screen.getByTestId('autocomplete-popup')).toHaveTextContent('Search results');
        expect(screen.getByTestId('autocomplete-popup')).not.toHaveTextContent('Recent searches');
    });

    test('remembers a submitted query and opens its search results', async () => {
        const user = userEvent.setup();
        recentSearchesStore.setState({ recentSearches: ['phone'] });
        render(<AutocompleteSearch shouldRenderResultsOverlay={false} />, { wrapper: CookiesStoreProvider });

        await user.type(screen.getByRole('searchbox'), 'apple{Enter}');

        expect(mockRouterPush).toHaveBeenCalledExactlyOnceWith({ pathname: '/search', query: { q: 'apple' } });
        expect(recentSearchesStore.getState().recentSearches).toEqual(['apple', 'phone']);
        expect(screen.getByRole('searchbox')).toHaveValue('');
    });

    test('opens search results of a recent query marked as a recent search', async () => {
        const user = userEvent.setup();
        recentSearchesStore.setState({ recentSearches: ['phone', 'laptop'] });
        render(<AutocompleteSearch shouldRenderResultsOverlay={false} />, { wrapper: CookiesStoreProvider });

        await user.click(screen.getByRole('searchbox'));
        await user.click(await screen.findByRole('button', { name: 'laptop' }));

        expect(mockRouterPush).toHaveBeenCalledExactlyOnceWith({
            pathname: '/search',
            query: { q: 'laptop', source: 'recentSearch' },
        });
        expect(recentSearchesStore.getState().recentSearches).toEqual(['laptop', 'phone']);
    });
});
