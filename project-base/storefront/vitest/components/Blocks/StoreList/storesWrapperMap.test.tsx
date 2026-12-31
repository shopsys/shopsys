import { act, fireEvent, render, screen } from '@testing-library/react';
import type { GoogleMap } from 'components/Basic/GoogleMap/GoogleMap';
import { StoresWrapper } from 'components/Blocks/StoreList/StoresWrapper';
import type { StoreListUserLocation } from 'components/Blocks/StoreList/usePaginatedStoreConnection';
import type { TypeListedStoreConnectionFragment } from 'graphql/requests/stores/fragments/ListedStoreConnectionFragment.generated';
import type { ComponentProps, ReactNode } from 'react';
import { beforeEach, describe, expect, test, vi } from 'vitest';

const visitor = { latitude: 49.66, longitude: 18.2 };

const testState = vi.hoisted(() => ({
    coordinates: null as { latitude: number; longitude: number } | null,
    mapProps: {} as Record<string, unknown>,
}));

vi.mock('utils/i18n/useTranslationWrapper', () => ({
    default: () => ({ lang: 'en', t: (key: string) => key }),
}));

vi.mock('store/useSessionStore', () => ({
    useSessionStore: (selector: (state: unknown) => unknown) => selector({ coordinates: testState.coordinates }),
}));

vi.mock('utils/formatting/useDisplayTimezone', () => ({ useDisplayTimezone: () => 'Europe/Prague' }));

vi.mock('components/providers/DomainConfigProvider', () => ({
    useDomainConfig: () => ({ defaultLocale: 'en' }),
}));

vi.mock('components/Basic/GoogleMap/GoogleMap', () => ({
    GoogleMap: (props: Record<string, unknown>) => {
        testState.mapProps = props;

        return null;
    },
}));

vi.mock('components/Blocks/StoreList/StoreExpandedInfo', () => ({
    StoreExpandedInfo: ({ store }: { store: { name: string } }) => <div>{`Detail of ${store.name}`}</div>,
}));

vi.mock('components/Blocks/OpeningHours/OpeningStatusRow', () => ({ OpeningStatusRow: () => null }));

vi.mock('react-infinite-scroll-component', () => ({
    default: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));

const createStoreEdge = (name: string, latitude: string, longitude: string) => ({
    node: {
        identifier: name,
        slug: `/${name}`,
        name,
        city: name,
        postcode: '',
        latitude,
        longitude,
        distance: null,
        openingHours: { openingHoursOfDays: [{ openingHoursRanges: [] }] },
    },
});

const createStores = (searchCoordinates: typeof visitor | null = null) =>
    ({
        searchCoordinates,
        pageInfo: { hasNextPage: false, endCursor: null },
        edges: [createStoreEdge('Ostrava', '49.85', '18.29'), createStoreEdge('Olomouc', '49.59', '17.25')],
    }) as unknown as TypeListedStoreConnectionFragment;

const userLocation: StoreListUserLocation = {
    isButtonVisible: false,
    isLocating: false,
    hasFailed: false,
    isSortedByUserLocation: false,
    sortStoresByUserLocation: vi.fn(),
    turnOffUserLocation: vi.fn(),
};

const renderStoresWrapper = (props: Partial<ComponentProps<typeof StoresWrapper>> = {}) =>
    render(
        <StoresWrapper
            appliedSearchTextValue=""
            isDistanceFromSearchText={false}
            searchTextValue=""
            stores={createStores()}
            userLocation={userLocation}
            onSearchTextCallback={vi.fn()}
            {...props}
        />,
    );

const getMapProps = () => testState.mapProps as ComponentProps<typeof GoogleMap>;
const getStoreSummary = (name: string) => screen.getByRole('button', { name: new RegExp(`^${name}`) });

describe('StoresWrapper map', () => {
    beforeEach(() => {
        testState.coordinates = null;
    });

    test('shows the visitor with the nearest store', () => {
        testState.coordinates = visitor;
        renderStoresWrapper();

        expect(getMapProps().userCoordinates).toEqual(visitor);
        expect(getMapProps().focusPoints).toEqual([visitor, { latitude: 49.85, longitude: 18.29 }]);
    });

    test('does not mark a clicked store as the location of the visitor', () => {
        renderStoresWrapper({ userCoordinates: { latitude: 49.85, longitude: 18.29 } });

        expect(getMapProps().userCoordinates).toBeNull();
    });

    test('marks the searched place and shows it with the nearest store', () => {
        testState.coordinates = visitor;
        const searchCoordinates = { latitude: 49.19, longitude: 16.6 };
        renderStoresWrapper({
            appliedSearchTextValue: 'Brno',
            isDistanceFromSearchText: true,
            searchTextValue: 'Brno',
            stores: createStores(searchCoordinates),
        });

        expect(getMapProps().additionalMarker).toEqual({ name: 'Brno', latitude: '49.19', longitude: '16.6' });
        expect(getMapProps().focusPoints).toEqual([searchCoordinates, { latitude: 49.85, longitude: 18.29 }]);
    });

    test('highlights the store opened in the list without moving the map and keeps only one store open', () => {
        renderStoresWrapper();
        const { focusPoints } = getMapProps();

        fireEvent.click(getStoreSummary('Ostrava'));
        fireEvent.click(getStoreSummary('Olomouc'));

        expect(getStoreSummary('Ostrava')).toHaveAttribute('aria-expanded', 'false');
        expect(getStoreSummary('Olomouc')).toHaveAttribute('aria-expanded', 'true');
        expect(getMapProps().activeMarkerIdentifier).toBe('Olomouc');
        expect(getMapProps().focusPoints).toBe(focusPoints);

        fireEvent.click(getStoreSummary('Olomouc'));

        expect(getMapProps().activeMarkerIdentifier).toBeNull();
    });

    test('opens the store clicked on the map without moving the map', () => {
        renderStoresWrapper();
        const { focusPoints } = getMapProps();

        act(() =>
            getMapProps().activeMarkerHandler?.({ identifier: 'Olomouc', latitude: '49.59', longitude: '17.25' }),
        );

        expect(getStoreSummary('Olomouc')).toHaveAttribute('aria-expanded', 'true');
        expect(getMapProps().activeMarkerIdentifier).toBe('Olomouc');
        expect(getMapProps().focusPoints).toBe(focusPoints);
    });

    test('selects a store in the list of pickup places without moving the map', () => {
        const onSelectStoreCallback = vi.fn();
        renderStoresWrapper({ selectedStoreUuid: '', variant: 'pickupSelection', onSelectStoreCallback });
        const { focusPoints } = getMapProps();

        fireEvent.click(screen.getByRole('radio', { name: /^Olomouc/ }));

        expect(onSelectStoreCallback).toHaveBeenCalledWith('Olomouc');
        expect(getMapProps().focusPoints).toBe(focusPoints);
    });
});
