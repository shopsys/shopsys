import { MapPoint } from 'types/map';

/** The link opens Google Maps in the browser, or in its application on a phone, with the route from the current location */
export const getNavigationUrl = (destination: MapPoint | string): string => {
    const destinationParameter =
        typeof destination === 'string' ? destination : `${destination.latitude},${destination.longitude}`;

    return `https://www.google.com/maps/dir/?${new URLSearchParams({ api: '1', destination: destinationParameter })}`;
};
