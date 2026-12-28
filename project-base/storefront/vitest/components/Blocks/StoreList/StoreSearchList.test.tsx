import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { StoreSearchList } from 'components/Blocks/StoreList/StoreSearchList';
import type { StoreListUserLocation } from 'components/Blocks/StoreList/usePaginatedStoreConnection';
import type { ComponentProps } from 'react';
import { describe, expect, test, vi } from 'vitest';

vi.mock('utils/i18n/useTranslationWrapper', () => ({
    default: () => ({ t: (key: string) => key }),
}));

const failureMessage = 'We could not find your location. Allow it in your browser, or enter a city or postcode.';
const newOrderMessage = 'Stores are sorted by the distance from your location.';

const createUserLocation = (overrides: Partial<StoreListUserLocation> = {}): StoreListUserLocation => ({
    isButtonVisible: true,
    isLocating: false,
    hasFailed: false,
    isSortedByUserLocation: false,
    sortStoresByUserLocation: vi.fn(async () => true),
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

const getLocationButton = () => screen.getByRole('button', { name: 'Use my location' });

describe('StoreSearchList location button', () => {
    test('moves the focus to the list and announces the new order once the stores are sorted', async () => {
        const { rerender } = render(getStoreSearchList(createUserLocation()));

        getLocationButton().focus();
        fireEvent.click(getLocationButton());

        await waitFor(() => expect(screen.getByRole('region', { name: 'Stores' })).toHaveFocus());

        const sortedUserLocation = createUserLocation({ isButtonVisible: false, isSortedByUserLocation: true });

        rerender(getStoreSearchList(sortedUserLocation, { isFetchingStores: true }));
        expect(screen.queryByText(newOrderMessage)).not.toBeInTheDocument();

        rerender(getStoreSearchList(sortedUserLocation));
        expect(screen.getByRole('status')).toHaveTextContent(newOrderMessage);
        expect(screen.queryByRole('button', { name: 'Use my location' })).not.toBeInTheDocument();

        rerender(getStoreSearchList(sortedUserLocation, { storeConnectionErrorMessage: 'Stores are not available' }));
        expect(screen.queryByText(newOrderMessage)).not.toBeInTheDocument();

        rerender(getStoreSearchList(createUserLocation({ isButtonVisible: false, isSortedByUserLocation: false })));
        expect(screen.queryByText(newOrderMessage)).not.toBeInTheDocument();
    });

    test('leaves the focus where the visitor moved it while the browser was locating', async () => {
        const location = Promise.withResolvers<boolean>();
        render(
            getStoreSearchList(
                createUserLocation({ isSortedByUserLocation: true, sortStoresByUserLocation: () => location.promise }),
            ),
        );

        fireEvent.click(getLocationButton());
        screen.getByRole('searchbox').focus();
        location.resolve(true);

        await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(newOrderMessage));
        expect(screen.getByRole('searchbox')).toHaveFocus();
    });

    test('explains a failure and keeps the button for another attempt', () => {
        render(getStoreSearchList(createUserLocation({ hasFailed: true })));

        expect(screen.getByRole('status')).toHaveTextContent(failureMessage);
        expect(getLocationButton()).toBeEnabled();
    });
});
