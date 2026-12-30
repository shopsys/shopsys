import { TypeCoordinates } from 'graphql/types';
import { useCallback, useEffect, useState } from 'react';
import { useSessionStore } from 'store/useSessionStore';

const GEOLOCATION_MAXIMUM_AGE_MS = 300000;
const GEOLOCATION_TIMEOUT_MS = 10000;

const isGeolocationSupportedByBrowser = () => typeof navigator !== 'undefined' && !!navigator.geolocation;

const getBrowserCoordinates = () =>
    new Promise<TypeCoordinates | null>((resolve) => {
        navigator.geolocation.getCurrentPosition(
            ({ coords }) => resolve({ latitude: coords.latitude, longitude: coords.longitude }),
            () => resolve(null),
            {
                maximumAge: GEOLOCATION_MAXIMUM_AGE_MS,
                timeout: GEOLOCATION_TIMEOUT_MS,
            },
        );
    });

const isGeolocationPermissionGranted = async () => {
    try {
        const permissionStatus = await navigator.permissions?.query({ name: 'geolocation' });

        return permissionStatus?.state === 'granted';
    } catch {
        // without a readable permission the visitor has to ask for the location by a click
        return false;
    }
};

/**
 * Returns the coordinates of the visitor shared across the session — every store listing (stores page, pickup
 * place selection, delivery options popup) therefore sorts the stores by the distance from the same place.
 *
 * The browser is asked on its own only when the visitor has already granted the permission. Otherwise the
 * coordinates have to be requested by `requestUserCoordinates` from a click, so the page never opens
 * the permission prompt by itself. The coordinates turned off by the visitor also wait for the next click.
 */
export const useUserCoordinates = () => {
    const coordinates = useSessionStore((s) => s.coordinates);
    const isLocationTurnedOff = useSessionStore((s) => s.isLocationTurnedOff);
    const updateCoordinates = useSessionStore((s) => s.updateCoordinates);
    const turnOffLocation = useSessionStore((s) => s.turnOffLocation);
    const [isGeolocationSupported, setIsGeolocationSupported] = useState(true);
    const areCoordinatesUnknown = coordinates === null;

    const requestUserCoordinates = useCallback(async () => {
        const browserCoordinates = await getBrowserCoordinates();

        if (browserCoordinates !== null) {
            updateCoordinates(browserCoordinates);
        }

        return browserCoordinates;
    }, [updateCoordinates]);

    useEffect(() => {
        if (!areCoordinatesUnknown) {
            return undefined;
        }

        if (!isGeolocationSupportedByBrowser()) {
            setIsGeolocationSupported(false);

            return undefined;
        }

        if (isLocationTurnedOff) {
            return undefined;
        }

        let isCancelled = false;

        const requestAlreadyPermittedCoordinates = async () => {
            const isPermissionGranted = await isGeolocationPermissionGranted();

            if (isPermissionGranted && !isCancelled) {
                await requestUserCoordinates();
            }
        };

        void requestAlreadyPermittedCoordinates();

        return () => {
            isCancelled = true;
        };
    }, [areCoordinatesUnknown, isLocationTurnedOff, requestUserCoordinates]);

    return { coordinates, isGeolocationSupported, requestUserCoordinates, turnOffLocation };
};
