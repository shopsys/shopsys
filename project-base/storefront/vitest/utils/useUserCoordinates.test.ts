import { act, renderHook } from '@testing-library/react';
import { useUserCoordinates } from 'utils/useUserCoordinates';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

const testState = vi.hoisted(() => ({
    coordinates: null as { latitude: number; longitude: number } | null,
    updateCoordinates: vi.fn(),
    isLocationTurnedOff: false,
}));

vi.mock('store/useSessionStore', () => ({
    useSessionStore: (selector: (state: unknown) => unknown) =>
        selector({
            coordinates: testState.coordinates,
            isLocationTurnedOff: testState.isLocationTurnedOff,
            updateCoordinates: testState.updateCoordinates,
        }),
}));

const pragueCoordinates = { latitude: 50.087, longitude: 14.421 };
const getCurrentPosition = vi.fn<Geolocation['getCurrentPosition']>();

const mockBrowser = (permissions?: { query: () => Promise<{ state: PermissionState }> }) => {
    vi.stubGlobal('navigator', { geolocation: { getCurrentPosition }, permissions });
};

const renderUserCoordinatesHook = async () => {
    const hook = renderHook(() => useUserCoordinates());
    // lets the permission query settle
    await act(async () => undefined);

    return hook;
};

describe('useUserCoordinates', () => {
    beforeEach(() => {
        testState.coordinates = null;
        testState.isLocationTurnedOff = false;
        testState.updateCoordinates.mockClear();
        getCurrentPosition.mockReset();
        getCurrentPosition.mockImplementation((success) =>
            success({ coords: pragueCoordinates } as GeolocationPosition),
        );
    });

    afterEach(() => {
        vi.unstubAllGlobals();
    });

    test('stores the coordinates in the session on its own when the permission is already granted', async () => {
        mockBrowser({ query: async () => ({ state: 'granted' }) });

        await renderUserCoordinatesHook();

        expect(getCurrentPosition).toHaveBeenCalledTimes(1);
        expect(getCurrentPosition).toHaveBeenCalledWith(expect.any(Function), expect.any(Function), {
            maximumAge: 300000,
            timeout: 10000,
        });
        expect(testState.updateCoordinates).toHaveBeenCalledWith(pragueCoordinates);
    });

    test('does not ask on its own for the location the visitor has turned off', async () => {
        testState.isLocationTurnedOff = true;
        mockBrowser({ query: async () => ({ state: 'granted' }) });

        const { result } = await renderUserCoordinatesHook();
        expect(getCurrentPosition).not.toHaveBeenCalled();

        await expect(result.current.requestUserCoordinates()).resolves.toEqual(pragueCoordinates);
    });

    test.each([
        ['the visitor has not decided yet', { query: async () => ({ state: 'prompt' as const }) }],
        ['the visitor has denied the permission', { query: async () => ({ state: 'denied' as const }) }],
        ['the browser has no Permissions API', undefined],
        ['the browser cannot query the geolocation permission', { query: () => Promise.reject(new TypeError()) }],
    ])('waits for the request when %s', async (_reason, permissions) => {
        mockBrowser(permissions);

        const { result } = await renderUserCoordinatesHook();

        expect(getCurrentPosition).not.toHaveBeenCalled();

        await expect(result.current.requestUserCoordinates()).resolves.toEqual(pragueCoordinates);
        expect(testState.updateCoordinates).toHaveBeenCalledWith(pragueCoordinates);
    });

    test('resolves to null when the browser refuses the request', async () => {
        mockBrowser();
        getCurrentPosition.mockImplementation((_success, error) => error?.({} as GeolocationPositionError));

        const { result } = await renderUserCoordinatesHook();

        await expect(result.current.requestUserCoordinates()).resolves.toBeNull();
        expect(testState.updateCoordinates).not.toHaveBeenCalled();
    });

    test('returns the session coordinates without asking the browser again', async () => {
        testState.coordinates = { latitude: 49.2, longitude: 16.6 };
        mockBrowser({ query: async () => ({ state: 'granted' }) });

        const { result } = await renderUserCoordinatesHook();

        expect(result.current.coordinates).toEqual({ latitude: 49.2, longitude: 16.6 });
        expect(getCurrentPosition).not.toHaveBeenCalled();
    });

    test('reports a browser without geolocation', async () => {
        vi.stubGlobal('navigator', {});

        const { result } = await renderUserCoordinatesHook();

        expect(result.current.isGeolocationSupported).toBe(false);
        expect(result.current.coordinates).toBeNull();
    });
});
