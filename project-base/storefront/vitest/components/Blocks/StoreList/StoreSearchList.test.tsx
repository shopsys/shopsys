import { fireEvent, render, screen } from '@testing-library/react';
import { StoreSearchList } from 'components/Blocks/StoreList/StoreSearchList';
import type { StoreListUserLocation } from 'components/Blocks/StoreList/usePaginatedStoreConnection';
import type { TypeListedStoreConnectionFragment } from 'graphql/requests/stores/fragments/ListedStoreConnectionFragment.generated';
import type { ComponentProps } from 'react';
import { describe, expect, test, vi } from 'vitest';

vi.mock('utils/i18n/useTranslationWrapper', () => ({
    default: () => ({
        t: (key: string, options?: Record<string, string>) =>
            key.replace(/{{ ?(\w+) ?}}/g, (_match, name: string) => options?.[name] ?? ''),
    }),
}));

const failureMessage = 'We could not find your location';
const newOrderMessage = 'Stores are sorted by the distance from your location.';

const createUserLocation = (overrides: Partial<StoreListUserLocation> = {}): StoreListUserLocation => ({
    isButtonVisible: true,
    isLocating: false,
    hasFailed: false,
    isSortedByUserLocation: false,
    sortStoresByUserLocation: vi.fn(async () => true),
    turnOffUserLocation: vi.fn(),
    ...overrides,
});

const getStoreSearchList = (
    userLocation: StoreListUserLocation,
    props: Partial<ComponentProps<typeof StoreSearchList>> = {},
) => (
    <StoreSearchList
        displayedStores={[]}
        isDistanceFromSearchText={false}
        isFetchingStores={false}
        isLoadingMoreStores={false}
        loadedStoresCount={0}
        searchTextValue=""
        stores={null}
        userLocation={userLocation}
        onSearchTextCallback={vi.fn()}
        {...props}
    />
);

const emptyStores = {
    searchCoordinates: null,
    pageInfo: { hasNextPage: false, endCursor: null },
    edges: [],
} as unknown as TypeListedStoreConnectionFragment;
const closedStores = {
    ...emptyStores,
    edges: [{ node: { identifier: 'ostrava' } }],
} as unknown as TypeListedStoreConnectionFragment;

const getLocationButton = () => screen.getByRole('button', { name: 'Use my location' });
const getStoreRegion = () => screen.getByRole('region', { name: 'Stores' });

describe('StoreSearchList location button', () => {
    test('announces the new order once the stores are sorted', async () => {
        const { rerender } = render(getStoreSearchList(createUserLocation()));
        expect(getLocationButton()).toHaveAttribute('aria-pressed', 'false');

        fireEvent.click(getLocationButton());

        const sortedUserLocation = createUserLocation({ isSortedByUserLocation: true });

        rerender(getStoreSearchList(sortedUserLocation, { isFetchingStores: true }));
        expect(screen.queryByText(newOrderMessage)).not.toBeInTheDocument();

        rerender(getStoreSearchList(sortedUserLocation));
        expect(await screen.findByText(newOrderMessage)).toBeInTheDocument();
        expect(getLocationButton()).toHaveAttribute('aria-pressed', 'true');

        rerender(getStoreSearchList(sortedUserLocation, { storeConnectionErrorMessage: 'Stores are not available' }));
        expect(screen.queryByText(newOrderMessage)).not.toBeInTheDocument();
    });

    test('turns the location off by the second click', () => {
        const userLocation = createUserLocation({ isSortedByUserLocation: true });
        render(getStoreSearchList(userLocation));

        fireEvent.click(getLocationButton());

        expect(userLocation.turnOffUserLocation).toHaveBeenCalledTimes(1);
        expect(userLocation.sortStoresByUserLocation).not.toHaveBeenCalled();
    });

    test('ignores another click while the browser is locating the visitor', () => {
        const userLocation = createUserLocation({ isLocating: true });
        render(getStoreSearchList(userLocation));

        fireEvent.click(getLocationButton());

        expect(getLocationButton()).toHaveAttribute('aria-busy', 'true');
        expect(userLocation.sortStoresByUserLocation).not.toHaveBeenCalled();
    });

    test('explains a failure and keeps the button for another attempt', () => {
        const userLocation = createUserLocation({ hasFailed: true });
        render(getStoreSearchList(userLocation));

        expect(screen.getByText(failureMessage).closest('[role="status"]')).toBeInTheDocument();

        fireEvent.click(getLocationButton());
        expect(userLocation.sortStoresByUserLocation).toHaveBeenCalledTimes(1);
    });
});

describe('StoreSearchList states', () => {
    test('tells that the stores are loading', () => {
        render(getStoreSearchList(createUserLocation(), { isFetchingStores: true }));

        expect(screen.getByText('Loading stores…').closest('[role="status"]')).toBeInTheDocument();
    });

    test('returns to all stores when nothing was found', () => {
        const onSearchTextCallback = vi.fn();
        const onTurnOffFilterCallback = vi.fn();
        render(
            getStoreSearchList(createUserLocation(), {
                stores: emptyStores,
                searchTextValue: ' <b>Hrdec</b> ',
                onSearchTextCallback,
                onTurnOffFilterCallback,
            }),
        );

        expect(screen.getByText('We found no store for “<b>Hrdec</b>”').closest('[role="status"]')).toBeInTheDocument();

        fireEvent.click(screen.getByRole('button', { name: 'Show all stores' }));

        expect(onSearchTextCallback).toHaveBeenCalledWith('');
        expect(onTurnOffFilterCallback).toHaveBeenCalledTimes(1);
        expect(getStoreRegion()).toHaveFocus();
    });

    test.each([
        ['with the first opening', 'The first ones open tomorrow at 9 AM.'],
        ['without an unknown first opening', null],
    ])('turns the filter off when every store is closed, %s', (_, firstOpeningText) => {
        const onSearchTextCallback = vi.fn();
        const onTurnOffFilterCallback = vi.fn();
        render(
            getStoreSearchList(createUserLocation(), {
                stores: closedStores,
                firstOpeningText,
                onSearchTextCallback,
                onTurnOffFilterCallback,
            }),
        );

        expect(screen.getByText('No store is open now')).toBeInTheDocument();
        expect(screen.queryAllByText(/^The first ones open/)).toHaveLength(firstOpeningText === null ? 0 : 1);

        fireEvent.click(screen.getByRole('button', { name: 'Show closed stores too' }));

        expect(onTurnOffFilterCallback).toHaveBeenCalledTimes(1);
        expect(onSearchTextCallback).not.toHaveBeenCalled();
    });

    test('loads the stores again after an error', () => {
        const onRetryCallback = vi.fn();
        render(
            getStoreSearchList(createUserLocation(), {
                storeConnectionErrorMessage: 'Stores could not be loaded.',
                onRetryCallback,
            }),
        );

        expect(screen.getByRole('alert')).toHaveTextContent('Stores could not be loaded.');

        fireEvent.click(screen.getByRole('button', { name: 'Try again' }));

        expect(onRetryCallback).toHaveBeenCalledTimes(1);
    });
});
