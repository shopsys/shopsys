import { act, fireEvent, render, screen } from '@testing-library/react';
import { ComplaintsContent } from 'components/Pages/Customer/Complaints/ComplaintsContent';
import { ComplaintsFilter } from 'components/Pages/Customer/Complaints/ComplaintsFilter';
import { OrdersContent } from 'components/Pages/Customer/Orders/OrdersContent';
import { OrdersFilter } from 'components/Pages/Customer/Orders/OrdersFilter';
import { RouterContext } from 'next/dist/shared/lib/router-context.shared-runtime';
import { NextRouter } from 'next/router';
import { ReactNode, useState } from 'react';
import { UrlQueries } from 'types/urlQueries';
import { SEARCH_QUERY_PARAMETER_NAME } from 'utils/queryParamNames';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

const LONGER_THAN_SEARCH_DEBOUNCE = 2000;

vi.mock('utils/i18n/useTranslationWrapper', () => ({
    default: () => ({ t: (key: string) => key }),
}));

vi.mock('components/providers/DomainConfigProvider', () => ({
    useDomainConfig: () => ({ url: 'https://example.com/', defaultLocale: 'en' }),
}));

vi.mock('components/Basic/HorizontalScrollHint/HorizontalScrollHint', () => ({ HorizontalScrollHint: () => null }));

vi.mock('utils/cart/useAddOrderItemsToCart', () => ({ useAddOrderItemsToCart: () => vi.fn() }));

vi.mock('utils/staticUrls/getInternationalizedStaticUrls', () => ({
    getInternationalizedStaticUrls: (urls: string[]) => urls,
}));

const replaceUrl = vi.fn();

const PageWithRouter: FC<{ children: ReactNode }> = ({ children }) => {
    const [query, setQuery] = useState<UrlQueries>({ [SEARCH_QUERY_PARAMETER_NAME]: 'unknown' });

    const replace = (url: { query: UrlQueries }) => {
        replaceUrl(url.query);
        setQuery(url.query);

        return Promise.resolve(true);
    };

    const router = { asPath: '/list', pathname: '/list', query, replace } as unknown as NextRouter;

    return (
        <RouterContext.Provider value={router}>
            <button type="button" onClick={() => setQuery({})}>
                Browser back
            </button>
            {children}
        </RouterContext.Provider>
    );
};

const emptyListProps = { filteredTotalCount: 0, hasActiveFilters: true, hasActiveStatus: false, hasNextPage: false };

const emptyLists = [
    [
        'orders',
        <>
            <OrdersFilter orderStatusCounts={[]} />
            <OrdersContent {...emptyListProps} areOrdersFetching={false} orders={[]} />
        </>,
    ],
    [
        'complaints',
        <>
            <ComplaintsFilter complaintStatusCounts={[]} />
            <ComplaintsContent {...emptyListProps} areComplaintsFetching={false} items={[]} />
        </>,
    ],
] as const;

const waitForSearchDebounce = () => act(() => vi.advanceTimersByTime(LONGER_THAN_SEARCH_DEBOUNCE));

describe.each(emptyLists)('empty list of %s', (_, emptyList) => {
    beforeEach(() => {
        vi.useFakeTimers();
        replaceUrl.mockClear();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    test('its button clears the search for good', () => {
        render(<PageWithRouter>{emptyList}</PageWithRouter>);
        const searchInput = screen.getByRole('searchbox');
        const emptyStateButton = screen.getAllByRole('button', { name: 'Clear filters' }).at(-1)!;

        fireEvent.click(emptyStateButton);
        waitForSearchDebounce();

        expect(searchInput).toHaveValue('');
        expect(replaceUrl).toHaveBeenCalledTimes(1);
        expect(replaceUrl).toHaveBeenLastCalledWith({});
    });

    test('going back to the list without a search does not return the search', () => {
        render(<PageWithRouter>{emptyList}</PageWithRouter>);

        fireEvent.click(screen.getByRole('button', { name: 'Browser back' }));
        waitForSearchDebounce();

        expect(screen.getByRole('searchbox')).toHaveValue('');
        expect(replaceUrl).not.toHaveBeenCalled();
    });

    test('a typed search gets to the URL once', () => {
        render(<PageWithRouter>{emptyList}</PageWithRouter>);

        fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'printer' } });
        waitForSearchDebounce();

        expect(screen.getByRole('searchbox')).toHaveValue('printer');
        expect(replaceUrl).toHaveBeenCalledTimes(1);
        expect(replaceUrl).toHaveBeenLastCalledWith({ [SEARCH_QUERY_PARAMETER_NAME]: 'printer' });
    });
});
