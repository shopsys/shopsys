import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { GoogleMap } from 'components/Basic/GoogleMap/GoogleMap';
import { StoresWrapper } from 'components/Blocks/StoreList/StoresWrapper';
import { usePaginatedStoreConnection } from 'components/Blocks/StoreList/usePaginatedStoreConnection';
import type { TypeListedStoreConnectionFragment } from 'graphql/requests/stores/fragments/ListedStoreConnectionFragment.generated';
import type { ComponentProps, ReactNode } from 'react';
import { useSessionStore } from 'store/useSessionStore';
import { Client, fetchExchange, gql, Provider } from 'urql';
import { beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';

// the typed text is searched 700 ms after the last key
const SEARCH_TIMEOUT = { timeout: 3000 };

type MapProps = ComponentProps<typeof GoogleMap>;

const requestedVariables: unknown[] = [];
const mapMovements = vi.hoisted(() => [] as unknown[]);
const latestMapProps = vi.hoisted(() => ({ current: {} as Record<string, unknown> }));

vi.mock('utils/i18n/useTranslationWrapper', () => ({
    default: () => ({ lang: 'en', t: (key: string) => key }),
}));

vi.mock('components/Basic/GoogleMap/GoogleMap', async () => {
    const { useEffect } = await import('react');

    return {
        GoogleMap: (props: MapProps) => {
            latestMapProps.current = props;

            useEffect(() => {
                mapMovements.push(props.focusPoints);
            }, [props.focusPoints]);

            return null;
        },
    };
});

vi.mock('components/Blocks/StoreList/StoreExpandedInfo', () => ({ StoreExpandedInfo: () => null }));

vi.mock('components/Blocks/OpeningHours/OpeningStatusRow', () => ({ OpeningStatusRow: () => null }));

vi.mock('utils/formatting/useDisplayTimezone', () => ({ useDisplayTimezone: () => 'Europe/Prague' }));

vi.mock('components/providers/DomainConfigProvider', () => ({
    useDomainConfig: () => ({ defaultLocale: 'en' }),
}));

vi.mock('react-infinite-scroll-component', () => ({
    default: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));

const storesQuery = gql`
    query StoresQuery($searchText: String, $coordinates: Coordinates) {
        stores(searchText: $searchText, coordinates: $coordinates) {
            edges
        }
    }
`;

const visitor = { latitude: 49.66, longitude: 18.2 };
const searchedPlace = { latitude: 49.19, longitude: 16.6 };
const ostrava = { latitude: 49.85, longitude: 18.29 };
const plzen = { latitude: 49.75, longitude: 13.38 };
const brno = { latitude: 49.19, longitude: 16.6 };

const createStoreEdge = (name: string, { latitude, longitude }: typeof visitor) => ({
    node: {
        identifier: name,
        slug: `/${name}`,
        name,
        city: name,
        postcode: '',
        latitude: `${latitude}`,
        longitude: `${longitude}`,
        distance: null,
        openingHours: { openingHoursOfDays: [{ openingHoursRanges: [] }] },
    },
});

const brnoMarker = { identifier: 'Brno', latitude: '49.19', longitude: '16.6' };

const plzenEdge = createStoreEdge('Plzeň', plzen);
const ostravaEdge = createStoreEdge('Ostrava', ostrava);
const brnoEdge = createStoreEdge('Brno', brno);

type StoresVariables = { searchText: string | null; coordinates: typeof visitor | null };

const getStoreEdges = ({ searchText, coordinates }: StoresVariables) => {
    if (searchText) {
        return [ostravaEdge];
    }

    if (coordinates === null) {
        return [plzenEdge, ostravaEdge];
    }

    return coordinates.latitude === brno.latitude ? [brnoEdge, ostravaEdge] : [ostravaEdge, plzenEdge];
};

const getStoresResponse = (variables: StoresVariables) => ({
    data: {
        stores: {
            edges: getStoreEdges(variables),
            pageInfo: { hasNextPage: false, endCursor: null },
            searchCoordinates: variables.searchText ? searchedPlace : null,
        },
    },
});

type StoresData = { stores: TypeListedStoreConnectionFragment };

// a new object on every call, the same as in the delivery options popup
const getStores = (data: StoresData | undefined) => data && { ...data.stores };

const StoreListWithMap: FC = () => {
    const storeConnection = usePaginatedStoreConnection<StoresData>({
        queryDocument: storesQuery,
        getStoreConnectionFromData: getStores,
    });

    return (
        <StoresWrapper
            appliedSearchTextValue={storeConnection.appliedSearchTextValue}
            isDistanceFromSearchText={storeConnection.isDistanceFromSearchText}
            isFetchingStores={storeConnection.isFetchingStores}
            searchTextValue={storeConnection.searchTextValue}
            storeConnectionErrorMessage={storeConnection.storeConnectionError && 'Stores are not available'}
            stores={storeConnection.stores}
            userCoordinates={storeConnection.userCoordinates}
            userLocation={storeConnection.userLocation}
            onSearchTextCallback={storeConnection.setSearchTextValue}
            onUserCoordinatesCallback={storeConnection.setUserCoordinates}
        />
    );
};

const renderStoreList = async (getResponse: (variables: StoresVariables) => object = getStoresResponse) => {
    const client = new Client({
        url: 'https://example.com/graphql',
        exchanges: [fetchExchange],
        preferGetMethod: false,
        fetch: async (_url, init) => {
            const { variables } = JSON.parse(String(init?.body));
            requestedVariables.push(variables);

            return Response.json(getResponse(variables));
        },
    });

    render(
        <Provider value={client}>
            <StoreListWithMap />
        </Provider>,
    );

    await waitFor(() => expect(mapMovements).toEqual([[]]));
};

const findFirstStore = async (name: string) => {
    await waitFor(
        () => expect(screen.getAllByRole('button', { name: /^(Plzeň|Ostrava|Brno)/ })[0]).toHaveTextContent(name),
        SEARCH_TIMEOUT,
    );
    // the map may still be about to move after the list has changed
    await act(async () => undefined);
};

describe('store list map movement', () => {
    beforeAll(() => {
        // jsdom does not implement it
        Element.prototype.scrollIntoView = vi.fn();
    });

    beforeEach(() => {
        mapMovements.length = 0;
        requestedVariables.length = 0;
        useSessionStore.setState({ coordinates: null });
    });

    test('moves once, to the visitor with the nearest store, when the location becomes known', async () => {
        await renderStoreList();

        act(() => useSessionStore.setState({ coordinates: visitor }));
        await findFirstStore('Ostrava');

        expect(mapMovements).toEqual([[], [visitor, ostrava]]);
    });

    test('moves once to the searched place with the nearest store', async () => {
        await renderStoreList();

        act(() => useSessionStore.setState({ coordinates: visitor }));
        await findFirstStore('Ostrava');
        fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'Brno' } });

        await waitFor(() => expect(mapMovements).toHaveLength(3), SEARCH_TIMEOUT);
        await act(async () => undefined);

        expect(mapMovements.slice(1)).toEqual([
            [visitor, ostrava],
            [searchedPlace, ostrava],
        ]);
    });

    test('stays with the visitor when only a space is searched', async () => {
        await renderStoreList();

        act(() => useSessionStore.setState({ coordinates: visitor }));
        await findFirstStore('Ostrava');
        fireEvent.change(screen.getByRole('searchbox'), { target: { value: ' ' } });
        await act(async () => await new Promise((resolve) => setTimeout(resolve, 800)));

        expect(mapMovements).toEqual([[], [visitor, ostrava]]);
    });

    test('returns to all stores when a search made after a click on the map is cleared', async () => {
        await renderStoreList();

        act(() => (latestMapProps.current as MapProps).activeMarkerHandler?.(brnoMarker));
        await findFirstStore('Brno');
        fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'Brno' } });
        await waitFor(() => expect(mapMovements).toEqual([[], [searchedPlace, ostrava]]), SEARCH_TIMEOUT);
        fireEvent.change(screen.getByRole('searchbox'), { target: { value: '' } });
        await findFirstStore('Plzeň');

        expect(mapMovements).toEqual([[], [searchedPlace, ostrava], []]);
    });

    test('stays in place when the stores near the visitor can not be loaded', async () => {
        await renderStoreList((variables) =>
            variables.coordinates ? { errors: [{ message: 'Failed' }] } : getStoresResponse(variables),
        );

        act(() => useSessionStore.setState({ coordinates: visitor }));
        expect(await screen.findByRole('alert')).toBeInTheDocument();

        expect(mapMovements).toEqual([[]]);
        expect(screen.queryByText('Plzeň')).not.toBeInTheDocument();
    });

    test('stays in place when the visitor clicks a store that is not in the list yet', async () => {
        await renderStoreList();

        act(() => (latestMapProps.current as MapProps).activeMarkerHandler?.(brnoMarker));
        await findFirstStore('Brno');

        expect((latestMapProps.current as MapProps).activeMarkerIdentifier).toBe('Brno');
        expect(mapMovements).toEqual([[]]);
    });

    test('keeps a store clicked on the map during a search open until the list contains it', async () => {
        await renderStoreList();

        fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'Ostrava' } });
        await findFirstStore('Ostrava');
        act(() => (latestMapProps.current as MapProps).activeMarkerHandler?.(brnoMarker));
        await findFirstStore('Brno');

        expect((latestMapProps.current as MapProps).activeMarkerIdentifier).toBe('Brno');
        expect(screen.getByRole('button', { name: /^Brno/ })).toHaveAttribute('aria-expanded', 'true');
    });

    test('keeps the list sorted by the clicked store until the typed text is searched', async () => {
        await renderStoreList();

        act(() => (latestMapProps.current as MapProps).activeMarkerHandler?.(brnoMarker));
        await findFirstStore('Brno');
        fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'Ostrava' } });
        await waitFor(() => expect(mapMovements).toHaveLength(2), SEARCH_TIMEOUT);

        expect(requestedVariables).toEqual([
            expect.objectContaining({ searchText: null, coordinates: null }),
            expect.objectContaining({ searchText: null, coordinates: brno }),
            expect.objectContaining({ searchText: 'Ostrava', coordinates: null }),
        ]);
    });

    test('closes an opened store that the search has left out, so it does not open again by itself', async () => {
        await renderStoreList();

        fireEvent.click(screen.getByRole('button', { name: /^Plzeň/ }));
        expect((latestMapProps.current as MapProps).activeMarkerIdentifier).toBe('Plzeň');

        fireEvent.change(screen.getByRole('searchbox'), { target: { value: 'Ostrava' } });
        await findFirstStore('Ostrava');
        expect((latestMapProps.current as MapProps).activeMarkerIdentifier).toBeNull();

        fireEvent.change(screen.getByRole('searchbox'), { target: { value: '' } });
        await findFirstStore('Plzeň');

        expect(screen.getByRole('button', { name: /^Plzeň/ })).toHaveAttribute('aria-expanded', 'false');
        expect(mapMovements).toEqual([[], [searchedPlace, ostrava], []]);
    });
});
