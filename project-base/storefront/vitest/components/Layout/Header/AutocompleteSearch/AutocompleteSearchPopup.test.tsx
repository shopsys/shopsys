import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AutocompleteSearchPopup } from 'components/Layout/Header/AutocompleteSearch/AutocompleteSearchPopup';
import { type TypeAutocompleteSearchQuery } from 'graphql/requests/search/queries/AutocompleteSearchQuery.generated';
import { GtmDeleteKeywordType } from 'gtm/enums/GtmDeleteKeywordType';
import { GtmSectionType } from 'gtm/enums/GtmSectionType';
import { onGtmAutocompleteResultClickEventHandler } from 'gtm/handlers/onGtmAutocompleteResultClickEventHandler';
import { onGtmDeleteKeywordEventHandler } from 'gtm/handlers/onGtmDeleteKeywordEventHandler';
import type { ReactNode } from 'react';
import { createRecentSearchesSlice, type RecentSearchesSlice } from 'store/slices/createRecentSearchesSlice';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { create, useStore } from 'zustand';

const recentSearchesStore = create<RecentSearchesSlice>()(createRecentSearchesSlice);

vi.mock('store/usePersistStore', () => ({
    usePersistStore: (selector: (state: RecentSearchesSlice) => unknown) => useStore(recentSearchesStore, selector),
}));

vi.mock('gtm/handlers/onGtmAutocompleteResultClickEventHandler', () => ({
    onGtmAutocompleteResultClickEventHandler: vi.fn(),
}));

vi.mock('gtm/handlers/onGtmDeleteKeywordEventHandler', () => ({
    onGtmDeleteKeywordEventHandler: vi.fn(),
}));

vi.mock('components/Basic/ExtendedNextLink/ExtendedNextLink', () => ({
    ExtendedNextLink: ({
        href,
        type,
        onClick,
        children,
    }: {
        href: string;
        type: string;
        onClick: () => void;
        children: ReactNode;
    }) => (
        <a
            href={href}
            data-page-type={type}
            onClick={(event) => {
                event.preventDefault();
                onClick();
            }}
        >
            {children}
        </a>
    ),
}));

vi.mock('next-translate/useTranslation', () => ({
    __esModule: true,
    default: () => ({
        t: (key: string) => key,
    }),
}));

vi.mock('components/providers/DomainConfigProvider', () => ({
    useDomainConfig: () => ({ url: 'https://example.com' }),
}));

vi.mock('utils/staticUrls/getInternationalizedStaticUrls', () => ({
    getInternationalizedStaticUrls: (urls: string[]) => urls,
}));

vi.mock('components/Layout/Header/AutocompleteSearch/AutocompleteSearchBrandsResult', () => ({
    AutocompleteSearchBrandsResult: () => <div>Brand results</div>,
}));

vi.mock('components/Layout/Header/AutocompleteSearch/AutocompleteFavoritesResult', () => ({
    AutocompleteFavoritesResult: () => <div>Favorites</div>,
}));

const autocompleteSearchResults = {
    articlesSearch: [],
    brandSearch: [{ __typename: 'Brand', name: 'Apple', slug: '/apple' }],
    categoriesSearch: { __typename: 'CategoryConnection', totalCount: 0, edges: [] },
    productsSearch: {
        __typename: 'ProductConnection',
        edges: [],
        totalCount: 0,
    },
} satisfies TypeAutocompleteSearchQuery;

describe('AutocompleteSearchPopup', () => {
    beforeEach(() => {
        vi.clearAllMocks();
        recentSearchesStore.setState({ recentSearches: [] });
    });

    test('keeps article and blog links and analytics working with only link data', async () => {
        const user = userEvent.setup();
        const onClosePopupCallback = vi.fn();
        const articlesSearch = [
            { __typename: 'ArticleSite', uuid: 'article', name: 'Shopping guide', slug: '/shopping-guide' },
            { __typename: 'BlogArticle', name: 'Shopping tips', slug: '/shopping-tips' },
        ] satisfies TypeAutocompleteSearchQuery['articlesSearch'];

        render(
            <AutocompleteSearchPopup
                areAutocompleteSearchDataFetching={false}
                autocompleteSearchQueryValue="shopping"
                autocompleteSearchResults={{ ...autocompleteSearchResults, articlesSearch }}
                favoritesData={undefined}
                recentSearches={[]}
                showFavorites={false}
                onClosePopupCallback={onClosePopupCallback}
                onRecentSearch={vi.fn()}
                onRecentSearchesRemoved={vi.fn()}
                onSearch={vi.fn()}
            />,
        );

        expect(screen.getByText('Articles (2)')).toBeInTheDocument();
        const articleLink = screen.getByRole('link', { name: 'Shopping guide' });
        const blogLink = screen.getByRole('link', { name: 'Shopping tips' });
        expect(articleLink).toHaveAttribute('href', '/shopping-guide');
        expect(articleLink).toHaveAttribute('data-page-type', 'article');
        expect(blogLink).toHaveAttribute('href', '/shopping-tips');
        expect(blogLink).toHaveAttribute('data-page-type', 'blogArticle');

        await user.click(articleLink);
        await user.click(blogLink);

        expect(onClosePopupCallback).toHaveBeenCalledTimes(2);
        expect(onGtmAutocompleteResultClickEventHandler).toHaveBeenNthCalledWith(
            1,
            'shopping',
            GtmSectionType.article,
            'Shopping guide',
        );
        expect(onGtmAutocompleteResultClickEventHandler).toHaveBeenNthCalledWith(
            2,
            'shopping',
            GtmSectionType.article,
            'Shopping tips',
        );
    });

    test('navigates to all results through the shared search action', async () => {
        const user = userEvent.setup();
        const onSearch = vi.fn();

        render(
            <AutocompleteSearchPopup
                areAutocompleteSearchDataFetching={false}
                autocompleteSearchQueryValue="apple"
                autocompleteSearchResults={autocompleteSearchResults}
                favoritesData={undefined}
                recentSearches={[]}
                showFavorites={false}
                onClosePopupCallback={vi.fn()}
                onRecentSearch={vi.fn()}
                onRecentSearchesRemoved={vi.fn()}
                onSearch={onSearch}
            />,
        );

        await user.click(screen.getByRole('button', { name: 'View all results' }));

        expect(onSearch).toHaveBeenCalledExactlyOnceWith('apple');
    });

    const renderRecentSearches = (onRecentSearch = vi.fn(), onRecentSearchesRemoved = vi.fn()) => {
        recentSearchesStore.setState({ recentSearches: ['phone', 'laptop'] });

        render(
            <AutocompleteSearchPopup
                areAutocompleteSearchDataFetching={false}
                autocompleteSearchQueryValue=""
                autocompleteSearchResults={undefined}
                favoritesData={undefined}
                recentSearches={['phone', 'laptop']}
                showFavorites={false}
                onClosePopupCallback={vi.fn()}
                onRecentSearch={onRecentSearch}
                onRecentSearchesRemoved={onRecentSearchesRemoved}
                onSearch={vi.fn()}
            />,
        );
    };

    test('searches a recent query again through the recent search action', async () => {
        const user = userEvent.setup();
        const onRecentSearch = vi.fn();
        renderRecentSearches(onRecentSearch);

        expect(screen.getByText('Recent searches')).toBeInTheDocument();
        expect(screen.queryByText('Could not find any results for the given query.')).not.toBeInTheDocument();

        await user.click(screen.getByRole('button', { name: 'phone' }));

        expect(onRecentSearch).toHaveBeenCalledExactlyOnceWith('phone');
        expect(onGtmAutocompleteResultClickEventHandler).toHaveBeenCalledExactlyOnceWith(
            'phone',
            GtmSectionType.recentSearch,
            'phone',
        );
    });

    test('removes one recent query and reports it as a deleted keyword', async () => {
        const user = userEvent.setup();
        const onRecentSearchesRemoved = vi.fn();
        renderRecentSearches(vi.fn(), onRecentSearchesRemoved);

        const [removePhoneButton] = screen.getAllByRole('button', { name: 'Remove {{ query }} from recent searches' });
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

    test('offers the favorites of the empty field when the query found nothing', () => {
        render(
            <AutocompleteSearchPopup
                areAutocompleteSearchDataFetching={false}
                autocompleteSearchQueryValue="xyzqwe"
                autocompleteSearchResults={{ ...autocompleteSearchResults, brandSearch: [] }}
                favoritesData={undefined}
                recentSearches={[]}
                showFavorites={false}
                onClosePopupCallback={vi.fn()}
                onRecentSearch={vi.fn()}
                onRecentSearchesRemoved={vi.fn()}
                onSearch={vi.fn()}
            />,
        );

        expect(screen.getByText('Could not find any results for the given query.')).toBeInTheDocument();
        expect(screen.getByText('Favorites')).toBeInTheDocument();
    });

    test('shows the results without the favorites when the query found something', () => {
        render(
            <AutocompleteSearchPopup
                areAutocompleteSearchDataFetching={false}
                autocompleteSearchQueryValue="apple"
                autocompleteSearchResults={autocompleteSearchResults}
                favoritesData={undefined}
                recentSearches={[]}
                showFavorites={false}
                onClosePopupCallback={vi.fn()}
                onRecentSearch={vi.fn()}
                onRecentSearchesRemoved={vi.fn()}
                onSearch={vi.fn()}
            />,
        );

        expect(screen.getByText('Brand results')).toBeInTheDocument();
        expect(screen.queryByText('Favorites')).not.toBeInTheDocument();
    });
});
