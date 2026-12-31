import { render, screen } from '@testing-library/react';
import { StoresWrapper } from 'components/Blocks/StoreList/StoresWrapper';
import type { StoreListUserLocation } from 'components/Blocks/StoreList/usePaginatedStoreConnection';
import { TIDs } from 'cypress/tids';
import { TypeListedStoreConnectionFragment } from 'graphql/requests/stores/fragments/ListedStoreConnectionFragment.generated';
import { TypeStoreOpeningStatusEnum } from 'graphql/types';
import { type ReactNode } from 'react';
import { StoreOrPacketeryPoint } from 'utils/packetery/types';
import { beforeEach, describe, expect, test, vi } from 'vitest';

const testState = vi.hoisted(() => ({
    defaultCoordinates: null as { latitude: number; longitude: number } | null,
    updateCoordinates: vi.fn(),
}));

vi.mock('utils/i18n/useTranslationWrapper', () => ({
    default: () => ({
        lang: 'en',
        t: (key: string) => key,
    }),
}));

vi.mock('store/useSessionStore', () => ({
    useSessionStore: (selector: (state: unknown) => unknown) =>
        selector({
            coordinates: testState.defaultCoordinates,
            updateCoordinates: testState.updateCoordinates,
        }),
}));

vi.mock('utils/formatting/useDisplayTimezone', () => ({ useDisplayTimezone: () => 'Europe/Prague' }));

vi.mock('components/providers/DomainConfigProvider', () => ({
    useDomainConfig: () => ({ defaultLocale: 'en' }),
}));

vi.mock('components/Basic/GoogleMap/GoogleMap', () => ({
    GoogleMap: () => <div data-testid="google-map" />,
}));

vi.mock('components/Blocks/OpeningHours/OpeningStatusRow', () => ({ OpeningStatusRow: () => null }));

vi.mock('react-infinite-scroll-component', () => ({
    default: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));

const storesWithoutResults: TypeListedStoreConnectionFragment = {
    __typename: 'StoreConnection',
    searchCoordinates: null,
    pageInfo: {
        hasNextPage: false,
        endCursor: null,
    },
    edges: [],
};

const userLocation: StoreListUserLocation = {
    isButtonVisible: false,
    isLocating: false,
    hasFailed: false,
    isSortedByUserLocation: false,
    sortStoresByUserLocation: vi.fn(),
    turnOffUserLocation: vi.fn(),
};

describe('StoresWrapper layout states', () => {
    beforeEach(() => {
        testState.defaultCoordinates = null;
        testState.updateCoordinates.mockClear();
    });

    test('keeps the search and map layout visible in initial error state', () => {
        const { container } = render(
            <StoresWrapper
                appliedSearchTextValue=""
                isDistanceFromSearchText={false}
                searchTextValue=""
                storeConnectionErrorMessage="Stores could not be loaded."
                stores={null}
                userLocation={userLocation}
                onSearchTextCallback={vi.fn()}
            />,
        );

        expect(screen.getByRole('searchbox', { name: 'City or postcode' })).toBeInTheDocument();
        expect(screen.getByRole('alert')).toHaveTextContent('Stores could not be loaded.');
        expect(container.querySelector(`[data-tid="${TIDs.stores_map}"]`)).toBeInTheDocument();
    });

    test('shows an empty result message without removing the map layout', () => {
        render(
            <StoresWrapper
                appliedSearchTextValue="unknown city"
                isDistanceFromSearchText
                searchTextValue="unknown city"
                stores={storesWithoutResults}
                userLocation={userLocation}
                onSearchTextCallback={vi.fn()}
            />,
        );

        expect(screen.getByRole('searchbox', { name: 'City or postcode' })).toBeInTheDocument();
        expect(screen.getByText('We found no store for “{{ searchText }}”')).toBeInTheDocument();
        expect(screen.getByTestId('google-map')).toBeInTheDocument();
    });

    test('offsets the sticky map below the fixed header on the stores page only', () => {
        const { container, unmount } = render(
            <StoresWrapper
                appliedSearchTextValue=""
                isDistanceFromSearchText={false}
                searchTextValue=""
                stores={storesWithoutResults}
                userLocation={userLocation}
                onSearchTextCallback={vi.fn()}
            />,
        );

        expect(container.querySelector(`[data-tid="${TIDs.stores_map}"]`)?.firstElementChild).toHaveClass(
            'vl:top-[calc(var(--sticky-navigation-offset,0px)+var(--spacing-5))]',
        );

        unmount();

        const { container: pickupSelectionContainer } = render(
            <StoresWrapper
                appliedSearchTextValue=""
                isDistanceFromSearchText={false}
                searchTextValue=""
                stores={storesWithoutResults}
                variant="pickupSelection"
                userLocation={userLocation}
                onSearchTextCallback={vi.fn()}
            />,
        );

        expect(
            pickupSelectionContainer.querySelector(`[data-tid="${TIDs.stores_map}"]`)?.firstElementChild,
        ).toHaveClass('vl:top-0');
    });

    test('leaves the map out of the selection of a pickup place on mobile', () => {
        vi.stubGlobal('innerWidth', 390);
        render(
            <StoresWrapper
                appliedSearchTextValue=""
                isDistanceFromSearchText={false}
                searchTextValue=""
                stores={storesWithoutResults}
                userLocation={userLocation}
                variant="pickupSelection"
                onSearchTextCallback={vi.fn()}
            />,
        );

        expect(screen.queryByTestId('google-map')).not.toBeInTheDocument();
        vi.unstubAllGlobals();
    });

    test('lists the store of the last order first with its loaded distance', () => {
        const createStore = (name: string, distance: number | null) =>
            ({
                identifier: name,
                slug: `/${name}`,
                name,
                city: name,
                postcode: '',
                latitude: '49.85',
                longitude: '18.29',
                distance,
                openingHours: { status: TypeStoreOpeningStatusEnum.Open, dayOfWeek: 1, openingHoursOfDays: [] },
            }) as unknown as StoreOrPacketeryPoint;
        const stores = {
            ...storesWithoutResults,
            edges: [{ node: createStore('Ostrava', 1000) }, { node: createStore('Brno', 2000) }],
        } as TypeListedStoreConnectionFragment;

        render(
            <StoresWrapper
                appliedSearchTextValue=""
                isDistanceFromSearchText={false}
                priorityStore={createStore('Brno', null)}
                searchTextValue=""
                stores={stores}
                userLocation={userLocation}
                variant="pickupSelection"
                onSearchTextCallback={vi.fn()}
                onSelectStoreCallback={vi.fn()}
            />,
        );

        const storeOptions = screen.getAllByRole('radio');

        expect(storeOptions).toHaveLength(2);
        expect(storeOptions[0]).toHaveTextContent('Brno');
        expect(storeOptions[0]).toHaveTextContent('{{ distance }} km from you');
        expect(storeOptions[1]).toHaveTextContent('Ostrava');
    });
});
