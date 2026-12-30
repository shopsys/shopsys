import { fireEvent, render, screen } from '@testing-library/react';
import { StoresWrapper } from 'components/Blocks/StoreList/StoresWrapper';
import type { StoreListUserLocation } from 'components/Blocks/StoreList/usePaginatedStoreConnection';
import type { TypeListedStoreConnectionFragment } from 'graphql/requests/stores/fragments/ListedStoreConnectionFragment.generated';
import { TypeStoreOpeningStatusEnum } from 'graphql/types';
import { type ComponentProps, type ReactNode, useState } from 'react';
import { beforeEach, describe, expect, test, vi } from 'vitest';

const testState = vi.hoisted(() => ({
    coordinates: null as { latitude: number; longitude: number } | null,
    mapProps: {} as Record<string, unknown>,
}));

vi.mock('utils/i18n/useTranslationWrapper', () => ({
    default: () => ({
        lang: 'en',
        t: (key: string, options?: { count?: number }) => key.replace('{{ count }}', `${options?.count}`),
    }),
}));

vi.mock('store/useSessionStore', () => ({
    useSessionStore: (selector: (state: unknown) => unknown) => selector({ coordinates: testState.coordinates }),
}));

vi.mock('components/Basic/GoogleMap/GoogleMap', () => ({
    GoogleMap: (props: Record<string, unknown>) => {
        testState.mapProps = props;

        return null;
    },
}));

vi.mock('components/Blocks/StoreList/StoreExpandedInfo', () => ({ StoreExpandedInfo: () => null }));
vi.mock('components/Blocks/OpeningHours/OpeningStatusRow', () => ({ OpeningStatusRow: () => null }));
vi.mock('components/Blocks/OpeningHours/OpeningStatus', () => ({ OpeningStatus: () => null }));

vi.mock('react-infinite-scroll-component', () => ({
    default: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));

const { Open, ClosedSoon, OpenSoon, Closed } = TypeStoreOpeningStatusEnum;

const createStores = (
    statuses: Record<string, TypeStoreOpeningStatusEnum>,
    { distance = null, hasNextPage = false }: { distance?: number | null; hasNextPage?: boolean } = {},
) =>
    ({
        searchCoordinates: null,
        pageInfo: { hasNextPage, endCursor: null },
        edges: Object.entries(statuses).map(([name, status], index) => ({
            node: {
                identifier: name,
                slug: `/${name}`,
                name,
                latitude: `${49.85 + index}`,
                longitude: '18.29',
                distance,
                openingHours: { status, openingHoursOfDays: [] },
            },
        })),
    }) as unknown as TypeListedStoreConnectionFragment;

const userLocation: StoreListUserLocation = {
    isButtonVisible: false,
    isLocating: false,
    hasFailed: false,
    isSortedByUserLocation: false,
    sortStoresByUserLocation: vi.fn(),
};

const StoresPage = (props: Partial<ComponentProps<typeof StoresWrapper>>) => {
    const [isOpenNowFilterActive, setIsOpenNowFilterActive] = useState(false);

    return (
        <StoresWrapper
            appliedSearchTextValue=""
            isDistanceFromSearchText={false}
            isOpenNowFilterActive={isOpenNowFilterActive}
            searchTextValue=""
            stores={null}
            userLocation={userLocation}
            onOpenNowFilterChange={setIsOpenNowFilterActive}
            onSearchTextCallback={vi.fn()}
            {...props}
        />
    );
};

const getSwitch = () => screen.getByRole('switch', { name: 'Open now' });
const getStoreNames = () =>
    screen
        .queryAllByRole('button', { expanded: false })
        .map((store) => store.querySelector('.font-secondary')?.textContent);

describe('open now filter of StoresWrapper', () => {
    beforeEach(() => {
        testState.coordinates = null;
    });

    test('shows only the open stores in the list and on the map', () => {
        const stores = createStores({ Ostrava: Open, Brno: Closed, Praha: OpenSoon, Olomouc: ClosedSoon });
        render(<StoresPage stores={stores} totalStoresCount={4} />);

        expect(getStoreNames()).toEqual(['Ostrava', 'Brno', 'Praha', 'Olomouc']);
        expect(screen.getByText('4 stores')).toBeInTheDocument();
        expect(testState.mapProps.visibleMarkerIdentifiers).toBeUndefined();

        fireEvent.click(getSwitch());

        expect(getStoreNames()).toEqual(['Ostrava', 'Olomouc']);
        expect(screen.getByText('2 open stores')).toBeInTheDocument();
        expect(testState.mapProps.visibleMarkerIdentifiers).toEqual(['Ostrava', 'Olomouc']);

        fireEvent.click(getSwitch());

        expect(getStoreNames()).toHaveLength(4);
    });

    test('does not count the open stores until all stores are loaded', () => {
        const firstPageOfStores = createStores({ Ostrava: Open }, { hasNextPage: true });
        const { rerender } = render(<StoresPage isFetchingStores stores={firstPageOfStores} totalStoresCount={2} />);
        fireEvent.click(getSwitch());

        expect(screen.queryByText('1 open stores')).not.toBeInTheDocument();
        expect(testState.mapProps.visibleMarkerIdentifiers).toBeUndefined();

        rerender(<StoresPage stores={createStores({ Ostrava: Open, Brno: Open })} totalStoresCount={2} />);

        expect(screen.getByText('2 open stores')).toBeInTheDocument();
        expect(testState.mapProps.visibleMarkerIdentifiers).toEqual(['Ostrava', 'Brno']);
    });

    test('keeps the map in its place when the nearest store is closed', () => {
        testState.coordinates = { latitude: 49.66, longitude: 18.2 };
        render(<StoresPage stores={createStores({ Ostrava: Closed, Brno: Open })} totalStoresCount={2} />);
        const { focusPoints } = testState.mapProps;
        expect(focusPoints).toHaveLength(2);

        fireEvent.click(getSwitch());

        expect(testState.mapProps.visibleMarkerIdentifiers).toEqual(['Brno']);
        expect(testState.mapProps.focusPoints).toBe(focusPoints);
    });

    test('closes the opened store when it is left out', () => {
        render(<StoresPage stores={createStores({ Ostrava: Open, Brno: Closed })} totalStoresCount={2} />);
        fireEvent.click(screen.getByRole('button', { name: /Brno/ }));
        expect(testState.mapProps.activeMarkerIdentifier).toBe('Brno');

        fireEvent.click(getSwitch());
        expect(testState.mapProps.activeMarkerIdentifier).toBeNull();

        fireEvent.click(getSwitch());
        expect(testState.mapProps.activeMarkerIdentifier).toBeNull();
    });

    test('advises to turn the filter off when no store is open', () => {
        render(<StoresPage stores={createStores({ Brno: Closed })} totalStoresCount={1} />);
        fireEvent.click(getSwitch());

        expect(screen.getByText('No store is open now')).toBeInTheDocument();
        expect(getSwitch()).toBeChecked();
    });

    test('tells that the stores are sorted by the distance', () => {
        render(<StoresPage stores={createStores({ Brno: Closed }, { distance: 1500 })} totalStoresCount={8} />);

        expect(screen.getByText('8 stores by distance')).toBeInTheDocument();
    });

    test('is not offered in the selection of a pickup place', () => {
        render(
            <StoresPage
                stores={createStores({ Brno: Closed })}
                variant="pickupSelection"
                onOpenNowFilterChange={undefined}
            />,
        );

        expect(screen.queryByRole('switch')).not.toBeInTheDocument();
    });
});
