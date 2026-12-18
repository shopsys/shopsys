import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AutocompleteSearchPopup } from 'components/Layout/Header/AutocompleteSearch/AutocompleteSearchPopup';
import { type TypeAutocompleteSearchQuery } from 'graphql/requests/search/queries/AutocompleteSearchQuery.generated';
import { GtmSectionType } from 'gtm/enums/GtmSectionType';
import { onGtmAutocompleteResultClickEventHandler } from 'gtm/handlers/onGtmAutocompleteResultClickEventHandler';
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
                onRecentSearchesRemoved={vi.fn()}
                onSearch={onSearch}
            />,
        );

        await user.click(screen.getByRole('button', { name: 'View all results' }));

        expect(onSearch).toHaveBeenCalledExactlyOnceWith('apple');
    });

    test('searches a recent query again, removes one query and clears all of them', async () => {
        const user = userEvent.setup();
        const onSearch = vi.fn();
        const onRecentSearchesRemoved = vi.fn();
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
                onRecentSearchesRemoved={onRecentSearchesRemoved}
                onSearch={onSearch}
            />,
        );

        expect(screen.getByText('Recent searches')).toBeInTheDocument();
        expect(screen.queryByText('Could not find any results for the given query.')).not.toBeInTheDocument();

        await user.click(screen.getByRole('button', { name: 'phone' }));

        expect(onSearch).toHaveBeenCalledExactlyOnceWith('phone');
        expect(onGtmAutocompleteResultClickEventHandler).toHaveBeenCalledExactlyOnceWith(
            'phone',
            GtmSectionType.recentSearch,
            'phone',
        );

        const [removePhoneButton] = screen.getAllByRole('button', { name: 'Remove {{ query }} from recent searches' });
        await user.click(removePhoneButton);
        expect(recentSearchesStore.getState().recentSearches).toEqual(['laptop']);

        await user.click(screen.getByRole('button', { name: 'Clear all' }));
        expect(recentSearchesStore.getState().recentSearches).toEqual([]);
        expect(onRecentSearchesRemoved).toHaveBeenCalledTimes(2);
    });
});
