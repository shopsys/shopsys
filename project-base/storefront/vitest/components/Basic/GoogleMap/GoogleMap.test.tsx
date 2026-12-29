import { act, fireEvent, render, screen } from '@testing-library/react';
import { GoogleMap } from 'components/Basic/GoogleMap/GoogleMap';
import { type ReactNode, useEffect } from 'react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

const map = vi.hoisted(() => ({
    fitBounds: vi.fn(),
    getBounds: vi.fn(),
    getCenter: vi.fn(),
    getZoom: vi.fn(),
    moveCamera: vi.fn(),
    panTo: vi.fn(),
    setOptions: vi.fn(),
    setZoom: vi.fn(),
}));
const googleApi = vi.hoisted(() => ({ isBlocked: false }));

vi.mock('utils/i18n/useTranslationWrapper', () => ({
    default: () => ({
        t: (key: string, options?: { count?: number }) => key.replace('{{ count }}', `${options?.count}`),
    }),
}));

vi.mock('envConfig', () => ({ getPublicConfigProperty: () => '' }));

vi.mock('components/providers/DomainConfigProvider', () => ({
    useDomainConfig: () => ({ mapSetting: { latitude: '49.8', longitude: '15.5', zoom: 7 } }),
}));

vi.mock('graphql/requests/stores/queries/MapStoresQuery.generated', () => ({
    useMapStoresQuery: () => [{ data: undefined }],
}));

vi.mock('components/Basic/Tooltip/Tooltip', () => ({
    Tooltip: ({ children }: { children: ReactNode }) => children,
}));

type GoogleMapReactProps = {
    children: ReactNode;
    onChange: (value: unknown) => void;
    onGoogleApiLoaded: (value: unknown) => void;
};

vi.mock('google-map-react', () => ({
    default: ({ children, onChange, onGoogleApiLoaded }: GoogleMapReactProps) => {
        useEffect(() => {
            onChange({ zoom: 7, bounds: { nw: { lat: 52, lng: 11 }, se: { lat: 48, lng: 20 } } });
            onGoogleApiLoaded({ map: googleApi.isBlocked ? null : map });
        }, []);

        return <div>{children}</div>;
    },
}));

class LatLngBoundsMock {
    points: { lat: number; lng: number }[] = [];

    extend(point: { lat: number; lng: number }) {
        this.points.push(point);

        return this;
    }

    contains({ lat, lng }: { lat: number; lng: number }) {
        const latitudes = this.points.map((point) => point.lat);
        const longitudes = this.points.map((point) => point.lng);

        return (
            Math.min(...latitudes) <= lat &&
            lat <= Math.max(...latitudes) &&
            Math.min(...longitudes) <= lng &&
            lng <= Math.max(...longitudes)
        );
    }
}

const visitor = { latitude: 49.66, longitude: 18.2 };
const ostrava = { identifier: 'ostrava', name: 'Ostrava', latitude: '49.85', longitude: '18.29' };
const ostravaPoint = { latitude: 49.85, longitude: 18.29 };
const plzen = { identifier: 'plzen', name: 'Plzeň', latitude: '49.75', longitude: '13.38' };
const plzenPoint = { latitude: 49.75, longitude: 13.38 };
const markers = [ostrava, plzen];

const createBounds = (...points: { lat: number; lng: number }[]) => {
    const bounds = new LatLngBoundsMock();
    points.forEach((point) => {
        bounds.extend(point);
    });

    return bounds;
};
const getLastBounds = () => map.fitBounds.mock.lastCall?.[0] as LatLngBoundsMock;
const isVisible = ({ latitude, longitude }: typeof visitor) =>
    getLastBounds().contains({ lat: latitude, lng: longitude });

describe('GoogleMap', () => {
    beforeEach(() => {
        googleApi.isBlocked = false;
        vi.stubGlobal('google', { maps: { LatLngBounds: LatLngBoundsMock } });
        vi.resetAllMocks();
    });

    afterEach(() => {
        vi.unstubAllGlobals();
    });

    test('shows all markers without focus points', () => {
        render(<GoogleMap markers={markers} />);

        expect(isVisible(ostravaPoint)).toBe(true);
        expect(isVisible(plzenPoint)).toBe(true);
    });

    test('moves only when the focus points change', () => {
        const focusPoints = [visitor, ostravaPoint];
        const { rerender } = render(<GoogleMap focusPoints={focusPoints} markers={markers} />);

        expect(isVisible(visitor)).toBe(true);
        expect(isVisible(ostravaPoint)).toBe(true);
        expect(isVisible(plzenPoint)).toBe(false);

        const moveCount = map.fitBounds.mock.calls.length;
        rerender(<GoogleMap activeMarkerIdentifier="plzen" focusPoints={focusPoints} markers={[...markers]} />);
        expect(map.fitBounds).toHaveBeenCalledTimes(moveCount);

        rerender(<GoogleMap focusPoints={[plzenPoint]} markers={markers} />);
        expect(map.fitBounds).toHaveBeenCalledTimes(moveCount + 1);
        expect(isVisible(plzenPoint)).toBe(true);
    });

    test('stays in place when a visible marker becomes active', () => {
        map.getBounds.mockReturnValue(createBounds({ lat: 48, lng: 12 }, { lat: 51, lng: 19 }));
        const { rerender } = render(<GoogleMap markers={markers} />);
        map.fitBounds.mockClear();

        rerender(<GoogleMap activeMarkerIdentifier="plzen" markers={markers} />);
        rerender(<GoogleMap markers={markers} />);

        expect(map.fitBounds).not.toHaveBeenCalled();
        expect(map.panTo).not.toHaveBeenCalled();
    });

    test('hides the markers left out by a filter and stays in place', () => {
        const { rerender } = render(<GoogleMap markers={markers} />);
        map.fitBounds.mockClear();

        rerender(<GoogleMap markers={markers} visibleMarkerIdentifiers={['plzen']} />);

        expect(screen.getByRole('button', { name: 'Plzeň' })).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Ostrava' })).not.toBeInTheDocument();
        expect(map.fitBounds).not.toHaveBeenCalled();
        expect(map.panTo).not.toHaveBeenCalled();
    });

    test('zooms out to an active marker out of the view', () => {
        const focusPoints = [visitor, ostravaPoint];
        map.getBounds.mockReturnValue(createBounds({ lat: 49.6, lng: 18 }, { lat: 49.9, lng: 18.4 }));
        const { rerender } = render(<GoogleMap focusPoints={focusPoints} markers={markers} />);

        rerender(<GoogleMap activeMarkerIdentifier="plzen" focusPoints={focusPoints} markers={markers} />);

        expect(isVisible(plzenPoint)).toBe(true);
        expect(isVisible(visitor)).toBe(true);
        expect(isVisible(ostravaPoint)).toBe(true);
    });

    test('does not break the page when the Google Maps script is blocked', () => {
        googleApi.isBlocked = true;
        vi.stubGlobal('google', { maps: {} });

        render(<GoogleMap focusPoints={[visitor]} markers={markers} userCoordinates={visitor} />);

        expect(map.fitBounds).not.toHaveBeenCalled();
    });

    test('marks the location of the visitor', () => {
        render(<GoogleMap markers={markers} userCoordinates={visitor} />);

        expect(screen.getByRole('img', { name: 'Your location' })).toBeInTheDocument();
    });

    test('shows the active marker even when a cluster would hide it', () => {
        const nearbyMarkers = [
            ostrava,
            { ...ostrava, identifier: 'poruba', name: 'Poruba', latitude: '49.83' },
            { ...ostrava, identifier: 'zabreh', name: 'Zábřeh', latitude: '49.80' },
        ];
        const { rerender } = render(<GoogleMap markers={nearbyMarkers} />);

        expect(screen.getByRole('button', { name: 'Zoom to 3 locations' })).toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Poruba' })).not.toBeInTheDocument();

        rerender(<GoogleMap activeMarkerIdentifier="poruba" markers={nearbyMarkers} />);

        expect(screen.getByRole('button', { name: 'Poruba' })).toHaveAttribute('aria-current', 'true');
        expect(screen.getByRole('button', { name: 'Zoom to 3 locations' })).toBeInTheDocument();
    });

    describe('zoom to a cluster', () => {
        const nearbyMarkers = [ostrava, { ...ostrava, identifier: 'opava', name: 'Opava', longitude: '18.09' }];
        const clusterPosition = { lat: expect.closeTo(49.85), lng: expect.closeTo(18.19) };
        const getCameraZooms = () => map.moveCamera.mock.calls.map(([camera]) => camera.zoom as number);

        const clickCluster = () => fireEvent.click(screen.getByRole('button', { name: 'Zoom to 2 locations' }));
        const setReducedMotion = (matches: boolean) => vi.stubGlobal('matchMedia', () => ({ matches }));

        beforeEach(() => {
            vi.useFakeTimers();
            map.getZoom.mockReturnValue(7);
            map.getCenter.mockReturnValue({ toJSON: () => ({ lat: 49.8, lng: 15.5 }) });
        });

        afterEach(() => {
            vi.useRealTimers();
        });

        test('moves smoothly and splits the cluster on the way', () => {
            setReducedMotion(false);
            render(<GoogleMap markers={nearbyMarkers} />);

            clickCluster();
            act(() => vi.advanceTimersByTime(100));
            expect(screen.getByRole('button', { name: 'Zoom to 2 locations' })).toBeInTheDocument();

            act(() => vi.advanceTimersByTime(2000));
            const cameraZooms = getCameraZooms();
            const zoomSteps = cameraZooms.slice(1).map((zoom, index) => zoom - cameraZooms[index]);

            expect(Math.min(...zoomSteps)).toBeGreaterThanOrEqual(0);
            expect(Math.max(...zoomSteps)).toBeLessThan(0.25);
            expect(Number.isInteger(cameraZooms.at(-1))).toBe(true);
            expect(map.moveCamera.mock.lastCall?.[0].center).toEqual(clusterPosition);
            expect(map.setOptions).toHaveBeenLastCalledWith({ isFractionalZoomEnabled: false });
            expect(screen.getByRole('button', { name: 'Opava' })).toBeInTheDocument();
            expect(screen.getByRole('button', { name: 'Ostrava' })).toBeInTheDocument();
        });

        test('moves at once when the visitor prefers reduced motion', () => {
            setReducedMotion(true);
            render(<GoogleMap markers={nearbyMarkers} />);

            clickCluster();

            expect(map.moveCamera).toHaveBeenCalledOnce();
            expect(screen.getByRole('button', { name: 'Opava' })).toBeInTheDocument();
        });

        test.each([
            ['drags the map', (element: Element) => fireEvent.pointerDown(element)],
            ['uses the wheel', (element: Element) => fireEvent.wheel(element)],
        ])('stops moving when the visitor %s', (_name, takeOverMap) => {
            setReducedMotion(false);
            const { container } = render(<GoogleMap markers={nearbyMarkers} />);

            clickCluster();
            act(() => vi.advanceTimersByTime(100));
            takeOverMap(container.querySelector('div div') as Element);
            const moveCount = map.moveCamera.mock.calls.length;
            act(() => vi.advanceTimersByTime(2000));

            expect(moveCount).toBeGreaterThan(0);
            expect(map.moveCamera).toHaveBeenCalledTimes(moveCount);
        });

        test('stops moving when the map is closed', () => {
            setReducedMotion(false);
            const { unmount } = render(<GoogleMap markers={nearbyMarkers} />);

            clickCluster();
            act(() => vi.advanceTimersByTime(100));
            unmount();
            const moveCount = map.moveCamera.mock.calls.length;
            vi.advanceTimersByTime(2000);

            expect(map.moveCamera).toHaveBeenCalledTimes(moveCount);
        });
    });

    test('selects a marker and clears the selection by another click', () => {
        const activeMarkerHandler = vi.fn();
        const { rerender } = render(<GoogleMap activeMarkerHandler={activeMarkerHandler} markers={markers} />);
        const plzenButton = screen.getByRole('button', { name: 'Plzeň' });

        fireEvent.click(plzenButton);
        expect(activeMarkerHandler).toHaveBeenLastCalledWith(plzen);

        rerender(
            <GoogleMap activeMarkerHandler={activeMarkerHandler} activeMarkerIdentifier="plzen" markers={markers} />,
        );
        expect(screen.getByRole('button', { name: 'Plzeň' })).toBe(plzenButton);

        fireEvent.click(plzenButton);
        expect(activeMarkerHandler).toHaveBeenLastCalledWith(null);
    });

    test('keeps the keyboard focus on a marker that is no longer active', () => {
        const { rerender } = render(<GoogleMap activeMarkerIdentifier="plzen" markers={markers} />);
        const plzenButton = screen.getByRole('button', { name: 'Plzeň' });
        plzenButton.focus();

        rerender(<GoogleMap markers={markers} />);

        expect(plzenButton).toHaveFocus();
    });
});
