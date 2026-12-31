import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AutocompleteSearch } from 'components/Layout/Header/AutocompleteSearch/AutocompleteSearch';
import { AUTOCOMPLETE_ITEM_SELECTOR } from 'components/Layout/Header/AutocompleteSearch/constants';
import { CookiesStoreProvider } from 'components/providers/CookiesStoreProvider';
import {
    type TypeAutocompleteSearchQuery,
    useAutocompleteSearchQuery,
} from 'graphql/requests/search/queries/AutocompleteSearchQuery.generated';
import type { AnchorHTMLAttributes, ComponentType, ReactNode } from 'react';
import { createRecentSearchesSlice, type RecentSearchesSlice } from 'store/slices/createRecentSearchesSlice';
import { afterEach, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';
import { create, useStore } from 'zustand';

const recentSearchesStore = create<RecentSearchesSlice>()(createRecentSearchesSlice);

vi.mock('store/usePersistStore', () => ({
    usePersistStore: (selector: (state: RecentSearchesSlice) => unknown) => useStore(recentSearchesStore, selector),
}));

// the popup loads on demand like in the application, so it is not rendered yet when the arrow key opens it
vi.mock('next/dynamic', async () => {
    const { lazy, Suspense } = await import('react');

    return {
        default: (loadComponent: () => Promise<ComponentType>) => {
            const LazyComponent = lazy(async () => ({ default: await loadComponent() }));

            return (props: object) => (
                <Suspense>
                    <LazyComponent {...props} />
                </Suspense>
            );
        },
    };
});

vi.mock('graphql/requests/autocomplete/queries/AutocompleteFavoritesQuery.generated', () => ({
    useAutocompleteFavoritesQuery: () => [{ fetching: false }],
}));

vi.mock('graphql/requests/search/queries/AutocompleteSearchQuery.generated', () => ({
    useAutocompleteSearchQuery: vi.fn(),
}));

vi.mock('components/Basic/ExtendedNextLink/ExtendedNextLink', () => ({
    ExtendedNextLink: ({
        skeletonType: _skeletonType,
        ...linkAttributes
    }: AnchorHTMLAttributes<HTMLAnchorElement> & { children?: ReactNode; skeletonType?: string }) => (
        <a {...linkAttributes} />
    ),
}));

vi.mock('next/router', () => ({
    useRouter: () => ({ push: vi.fn() }),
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

vi.mock('gtm/utils/pageReadyEvents/productList/useGtmSliderProductListViewEvent', () => ({
    useGtmSliderProductListViewEvent: vi.fn(),
}));

const searchResults = {
    articlesSearch: [],
    brandSearch: [{ __typename: 'Brand', name: 'Apple', slug: '/apple' }],
    categoriesSearch: { __typename: 'CategoryConnection', totalCount: 0, edges: [] },
    productsSearch: { __typename: 'ProductConnection', totalCount: 0, edges: [] },
} satisfies TypeAutocompleteSearchQuery;

const mockSearchQuery = (searchData: TypeAutocompleteSearchQuery | undefined, isFetching: boolean) => {
    vi.mocked(useAutocompleteSearchQuery).mockReturnValue([
        { data: searchData, fetching: isFetching, stale: false, hasNext: false },
        vi.fn(),
    ]);
};

describe('AutocompleteSearch opened with the arrow down key', () => {
    const offsetParentDescriptor = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'offsetParent');

    // the first transformation of the popup module takes longer than the tests wait for it
    beforeAll(async () => {
        await import('components/Layout/Header/AutocompleteSearch/AutocompleteSearchPopup');
    });

    beforeEach(() => {
        mockSearchQuery(undefined, false);
        recentSearchesStore.setState({ recentSearches: [] });
        // jsdom neither scrolls nor lays out the page, so every rendered result counts as visible
        window.HTMLElement.prototype.scrollIntoView = vi.fn();
        Object.defineProperty(HTMLElement.prototype, 'offsetParent', {
            configurable: true,
            get() {
                return this.parentNode;
            },
        });
    });

    afterEach(() => {
        if (offsetParentDescriptor) {
            Object.defineProperty(HTMLElement.prototype, 'offsetParent', offsetParentDescriptor);
        }
    });

    const autocompleteSearch = <AutocompleteSearch shouldRenderResultsOverlay={false} />;

    const reopenPopupWhileSearchIsLoading = async () => {
        mockSearchQuery(undefined, true);
        const user = userEvent.setup();
        const { rerender } = render(autocompleteSearch, { wrapper: CookiesStoreProvider });
        await user.type(screen.getByRole('searchbox'), 'apple');
        await user.keyboard('{Escape}{ArrowDown}');

        const finishSearch = () => {
            mockSearchQuery(searchResults, false);
            rerender(<AutocompleteSearch shouldRenderResultsOverlay={false} />);
        };

        return { user, finishSearch };
    };

    test('opens the closed popup of an empty field and moves through the recent searches', async () => {
        const user = userEvent.setup();
        recentSearchesStore.setState({ recentSearches: ['phone', 'laptop'] });
        render(autocompleteSearch, { wrapper: CookiesStoreProvider });

        await user.tab();
        expect(screen.getByRole('searchbox')).toHaveFocus();
        expect(screen.queryByRole('button', { name: 'phone' })).not.toBeInTheDocument();

        await user.keyboard('{ArrowDown}');
        await waitFor(() => expect(screen.getByRole('button', { name: 'phone' })).toHaveFocus());

        await user.keyboard('{ArrowDown}');
        expect(screen.getByRole('button', { name: 'laptop' })).toHaveFocus();

        await user.keyboard('{ArrowUp}{ArrowUp}');
        expect(screen.getByRole('searchbox')).toHaveFocus();
    });

    test('keeps the popup closed when there is nothing to offer', async () => {
        const user = userEvent.setup();
        render(autocompleteSearch, { wrapper: CookiesStoreProvider });

        await user.tab();
        await user.keyboard('{ArrowDown}');

        expect(screen.getByRole('searchbox')).toHaveFocus();
        // neither the results nor their skeleton
        expect(screen.queryByRole('status')).not.toBeInTheDocument();
        expect(document.querySelector(AUTOCOMPLETE_ITEM_SELECTOR)).not.toBeInTheDocument();
    });

    test('focuses the first result after the search loads', async () => {
        const { finishSearch } = await reopenPopupWhileSearchIsLoading();
        expect(screen.getByRole('searchbox')).toHaveFocus();

        finishSearch();

        await waitFor(() => expect(screen.getByRole('link', { name: 'Apple' })).toHaveFocus());
    });

    test('leaves the focus in the field when the customer types before the search loads', async () => {
        const { user, finishSearch } = await reopenPopupWhileSearchIsLoading();
        await user.keyboard('s');

        finishSearch();

        expect(await screen.findByRole('link', { name: 'Apple' })).toBeInTheDocument();
        expect(screen.getByRole('searchbox')).toHaveFocus();
    });

    test('leaves the focus where the customer moved it before the search loads', async () => {
        const { user, finishSearch } = await reopenPopupWhileSearchIsLoading();
        await user.tab();
        const searchButton = screen.getByRole('button', { name: 'Go to search page' });
        expect(searchButton).toHaveFocus();

        finishSearch();

        expect(await screen.findByRole('link', { name: 'Apple' })).toBeInTheDocument();
        expect(searchButton).toHaveFocus();
    });
});
