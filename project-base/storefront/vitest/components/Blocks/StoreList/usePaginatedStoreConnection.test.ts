import { act, renderHook } from '@testing-library/react';
import { usePaginatedStoreConnection } from 'components/Blocks/StoreList/usePaginatedStoreConnection';
import { DocumentNode } from 'graphql';
import { TypeListedStoreConnectionFragment } from 'graphql/requests/stores/fragments/ListedStoreConnectionFragment.generated';
import { TypeCoordinates } from 'graphql/types';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

const KNOWN_COORDINATES: TypeCoordinates = { latitude: 50, longitude: 14 };

const testState = vi.hoisted(() => ({
    defaultCoordinates: { latitude: 50, longitude: 14 } as { latitude: number; longitude: number } | null,
    queryVariables: [] as Array<Record<string, unknown>>,
}));

vi.mock('store/useSessionStore', () => ({
    useSessionStore: (selector: (state: unknown) => unknown) =>
        selector({
            coordinates: testState.defaultCoordinates,
            updateCoordinates: (coordinates: { latitude: number; longitude: number } | null) => {
                testState.defaultCoordinates = coordinates;
            },
            turnOffLocation: () => {
                testState.defaultCoordinates = null;
            },
        }),
}));

vi.mock('urql', () => ({
    useClient: () => ({
        query: vi.fn(() => ({
            toPromise: vi.fn(async () => ({ data: undefined })),
        })),
    }),
    useQuery: ({ variables }: { variables: Record<string, unknown> }) => {
        testState.queryVariables.push(variables);

        return [{ data: undefined, fetching: false, error: undefined }, vi.fn()];
    },
}));

vi.mock('utils/useDebounce', () => ({
    useDebounce: <TValue>(value: TValue) => value,
}));

const renderStoreConnectionHook = () =>
    renderHook(({ pageSize }: { pageSize?: number | null } = {}) =>
        usePaginatedStoreConnection<{ stores: TypeListedStoreConnectionFragment | null }>({
            pageSize,
            queryDocument: {} as DocumentNode,
            getStoreConnectionFromData: (data) => data?.stores,
        }),
    );

const getLatestQueryVariables = () => testState.queryVariables.at(-1);

const mockBrowserGeolocation = (
    getCurrentPosition: (success: PositionCallback, error: () => void) => void,
    permissionState: PermissionState = 'prompt',
) => {
    vi.stubGlobal('navigator', {
        geolocation: { getCurrentPosition },
        permissions: { query: vi.fn(async () => ({ state: permissionState })) },
    });
};

const provideCoordinates = (coordinates: TypeCoordinates) => (success: PositionCallback) => {
    success({ coords: coordinates } as GeolocationPosition);
};

describe('usePaginatedStoreConnection', () => {
    beforeEach(() => {
        testState.queryVariables = [];
        testState.defaultCoordinates = KNOWN_COORDINATES;
        mockBrowserGeolocation(vi.fn());
    });

    afterEach(() => {
        vi.unstubAllGlobals();
    });

    test('loads all stores at once without the page size', () => {
        const { rerender } = renderStoreConnectionHook();
        expect(getLatestQueryVariables()).toMatchObject({ first: 10 });

        rerender({ pageSize: null });
        expect(getLatestQueryVariables()).toMatchObject({ first: null });
    });

    test('uses default user coordinates when there is no search text', () => {
        renderStoreConnectionHook();

        expect(getLatestQueryVariables()).toMatchObject({
            searchText: null,
            coordinates: KNOWN_COORDINATES,
        });
    });

    test('sorts by the visitor location right away when the browser already has the permission', async () => {
        testState.defaultCoordinates = null;
        const browserCoordinates: TypeCoordinates = { latitude: 49.2, longitude: 16.6 };
        mockBrowserGeolocation(provideCoordinates(browserCoordinates), 'granted');

        const { rerender } = renderStoreConnectionHook();
        await act(async () => undefined);
        rerender();

        expect(testState.defaultCoordinates).toEqual(browserCoordinates);
        expect(getLatestQueryVariables()).toMatchObject({ coordinates: browserCoordinates });
    });

    test('keeps the default order and offers the location button until the visitor asks for the location', async () => {
        testState.defaultCoordinates = null;
        const getCurrentPosition = vi.fn();
        mockBrowserGeolocation(getCurrentPosition);

        const { result } = renderStoreConnectionHook();
        await act(async () => undefined);

        expect(getCurrentPosition).not.toHaveBeenCalled();
        expect(result.current.userLocation.isButtonVisible).toBe(true);
        expect(getLatestQueryVariables()).toMatchObject({ coordinates: null });
    });

    test('does not offer the location button when the browser has no geolocation', () => {
        testState.defaultCoordinates = null;
        vi.stubGlobal('navigator', {});

        const { result } = renderStoreConnectionHook();

        expect(result.current.userLocation.isButtonVisible).toBe(false);
        expect(getLatestQueryVariables()).toMatchObject({ coordinates: null });
    });

    test('replaces the searched text and the place chosen on the map by the requested location', async () => {
        testState.defaultCoordinates = null;
        const browserCoordinates: TypeCoordinates = { latitude: 49.2, longitude: 16.6 };
        mockBrowserGeolocation(provideCoordinates(browserCoordinates));
        const { result } = renderStoreConnectionHook();

        act(() => {
            result.current.setUserCoordinates({ latitude: 48.1, longitude: 17.1 });
            result.current.setSearchTextValue('Ostrava');
        });
        await act(async () => {
            expect(await result.current.userLocation.sortStoresByUserLocation()).toBe(true);
        });

        expect(result.current.searchTextValue).toBe('');
        expect(result.current.userLocation.isSortedByUserLocation).toBe(true);
        expect(getLatestQueryVariables()).toMatchObject({ searchText: null, coordinates: browserCoordinates });
    });

    test('returns the stores to their original order once the location is turned off', () => {
        const { result, rerender } = renderStoreConnectionHook();
        expect(getLatestQueryVariables()).toMatchObject({ coordinates: KNOWN_COORDINATES });

        act(() => result.current.userLocation.turnOffUserLocation());
        rerender();

        expect(result.current.userLocation.isSortedByUserLocation).toBe(false);
        expect(getLatestQueryVariables()).toMatchObject({ coordinates: null });
    });

    test('follows the location turned off in another list, but keeps the place chosen on the map', () => {
        const chosenPlace: TypeCoordinates = { latitude: 48.1, longitude: 17.1 };
        const sortedByLocation = renderStoreConnectionHook();
        const sortedByChosenPlace = renderStoreConnectionHook();
        act(() => sortedByChosenPlace.result.current.setUserCoordinates(chosenPlace));

        testState.defaultCoordinates = null;
        sortedByLocation.rerender();
        expect(getLatestQueryVariables()).toMatchObject({ coordinates: null });

        sortedByChosenPlace.rerender();
        expect(getLatestQueryVariables()).toMatchObject({ coordinates: chosenPlace });
    });

    test('keeps the searched text and its results when the location is not available', async () => {
        testState.defaultCoordinates = null;
        mockBrowserGeolocation((_success, error) => error());
        const { result } = renderStoreConnectionHook();

        act(() => result.current.setSearchTextValue('Ostrava'));
        await act(async () => {
            expect(await result.current.userLocation.sortStoresByUserLocation()).toBe(false);
        });

        expect(result.current.userLocation).toMatchObject({
            hasFailed: true,
            isButtonVisible: true,
            isLocating: false,
        });
        expect(result.current.searchTextValue).toBe('Ostrava');
        expect(getLatestQueryVariables()).toMatchObject({ searchText: 'Ostrava', coordinates: null });

        act(() => result.current.setSearchTextValue('Brno'));
        expect(result.current.userLocation.hasFailed).toBe(false);
    });

    test('keeps a text typed while the browser is still locating the visitor', async () => {
        testState.defaultCoordinates = null;
        const getCurrentPosition = vi.fn<(success: PositionCallback) => void>();
        mockBrowserGeolocation(getCurrentPosition);
        const { result } = renderStoreConnectionHook();

        let sorting: Promise<boolean> | undefined;
        act(() => {
            sorting = result.current.userLocation.sortStoresByUserLocation();
        });
        expect(result.current.userLocation.isLocating).toBe(true);
        act(() => result.current.setSearchTextValue('Ostrava'));
        await act(async () => {
            provideCoordinates(KNOWN_COORDINATES)(getCurrentPosition.mock.calls[0][0]);
            await sorting;
        });

        expect(result.current.searchTextValue).toBe('Ostrava');
        expect(result.current.userLocation.isLocating).toBe(false);
    });

    test('does not report a failure to a visitor who has typed a text in the meantime', async () => {
        testState.defaultCoordinates = null;
        const getCurrentPosition = vi.fn<(success: PositionCallback, error: () => void) => void>();
        mockBrowserGeolocation(getCurrentPosition);
        const { result } = renderStoreConnectionHook();

        let sorting: Promise<boolean> | undefined;
        act(() => {
            sorting = result.current.userLocation.sortStoresByUserLocation();
        });
        act(() => result.current.setSearchTextValue('Ostrava'));
        await act(async () => {
            getCurrentPosition.mock.calls[0][1]();
            await sorting;
        });

        expect(result.current.userLocation).toMatchObject({ hasFailed: false, isLocating: false });
        expect(result.current.searchTextValue).toBe('Ostrava');
    });

    test('switches to the shared coordinates once they become known', () => {
        testState.defaultCoordinates = null;

        const { rerender } = renderStoreConnectionHook();
        expect(getLatestQueryVariables()).toMatchObject({ coordinates: null });

        testState.defaultCoordinates = KNOWN_COORDINATES;
        rerender();

        expect(getLatestQueryVariables()).toMatchObject({ coordinates: KNOWN_COORDINATES });
    });

    test('keeps locally overridden coordinates instead of the shared ones', () => {
        const overriddenCoordinates: TypeCoordinates = { latitude: 48.1, longitude: 17.1 };
        const { result } = renderStoreConnectionHook();

        act(() => result.current.setUserCoordinates(overriddenCoordinates));

        expect(getLatestQueryVariables()).toMatchObject({ coordinates: overriddenCoordinates });
    });

    test('keeps the local override even when the shared coordinates arrive later', () => {
        testState.defaultCoordinates = null;
        const overriddenCoordinates: TypeCoordinates = { latitude: 48.1, longitude: 17.1 };
        const { result, rerender } = renderStoreConnectionHook();

        act(() => result.current.setUserCoordinates(overriddenCoordinates));
        testState.defaultCoordinates = KNOWN_COORDINATES;
        rerender();

        expect(getLatestQueryVariables()).toMatchObject({ coordinates: overriddenCoordinates });
    });

    test('says whether the stores are sorted by the location of the visitor', () => {
        const { result } = renderStoreConnectionHook();
        expect(result.current.userLocation.isSortedByUserLocation).toBe(true);

        act(() => result.current.setUserCoordinates({ latitude: 48.1, longitude: 17.1 }));
        expect(result.current.userLocation.isSortedByUserLocation).toBe(false);

        act(() => result.current.setUserCoordinates(KNOWN_COORDINATES));
        act(() => result.current.setSearchTextValue('Ostrava'));
        expect(result.current.userLocation.isSortedByUserLocation).toBe(false);
    });

    test('does not send user coordinates while searching by text', () => {
        const { result } = renderStoreConnectionHook();

        act(() => result.current.setSearchTextValue('asdfasdfasdf'));

        expect(getLatestQueryVariables()).toMatchObject({
            searchText: 'asdfasdfasdf',
            coordinates: null,
        });
    });
});
