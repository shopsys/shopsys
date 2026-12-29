import { getCurrentPickupPlaceOpeningHours } from './getCurrentPickupPlaceOpeningHours';
import { PickupPlaceOpeningHours } from './pickupPlaceOpeningTimes';
import { PacketeryExtendedPoint, PacketeryPickFunction, StoreOrPacketeryPoint } from './types';

/**
 * @see https://docs.packetery.com/01-pickup-point-selection/02-widget-v6.html
 */

export const packeteryPick: PacketeryPickFunction = (apiKey, callback, opts, inElement) => {
    let defaultInElement: HTMLElement | undefined | null = inElement;

    if (defaultInElement === undefined) {
        defaultInElement = document.getElementById('packetery-container');
    }

    if (defaultInElement === null) {
        return;
    }

    window.Packeta?.Widget?.pick?.(apiKey, callback, opts, inElement);
};

export const mapPacketeryExtendedPoint = (
    packeteryExtendedPoint: PacketeryExtendedPoint,
    timezone: string,
): StoreOrPacketeryPoint => ({
    __typename: 'Store',
    slug: '',
    latitude: null,
    longitude: null,
    identifier: packeteryExtendedPoint.id.toString(),
    description: packeteryExtendedPoint.directions,
    name: packeteryExtendedPoint.place,
    city: packeteryExtendedPoint.city,
    street: packeteryExtendedPoint.street,
    country: {
        __typename: 'Country',
        code: packeteryExtendedPoint.country.toUpperCase(),
        name: packeteryExtendedPoint.country.toUpperCase(),
    },
    postcode: packeteryExtendedPoint.zip.replaceAll(' ', ''),
    openingHours: mapPacketeryOpeningHoursToInternalOpeningHours(packeteryExtendedPoint, timezone),
    distance: null,
    specialMessage: null,
    phone: null,
    email: null,
});

const mapPacketeryOpeningHoursToInternalOpeningHours = (
    packeteryExtendedPoint: PacketeryExtendedPoint,
    timezone: string,
): StoreOrPacketeryPoint['openingHours'] => {
    const daysMap = {
        monday: 1,
        tuesday: 2,
        wednesday: 3,
        thursday: 4,
        friday: 5,
        saturday: 6,
        sunday: 7,
    };

    const openingHoursOfDays: PickupPlaceOpeningHours['openingHoursOfDays'] = [];

    const parseTimeRange = (range: string) => {
        const [openingTime, closingTime] = range.split('–');
        return { openingTime, closingTime };
    };

    const parseOpeningHours = (hours: string) => {
        if (hours === '') {
            return [];
        }

        if (hours.toLowerCase() === 'nonstop') {
            return [
                {
                    openingTime: '00:00',
                    closingTime: '23:59',
                },
            ];
        }

        return hours.split(', ').map(parseTimeRange);
    };

    // Process regular hours and fill openingHoursOfDays
    for (const [day, hours] of Object.entries(packeteryExtendedPoint.openingHours.regular)) {
        const openingHoursRanges = parseOpeningHours(hours as string);
        const dayOfWeek = daysMap[day as keyof typeof daysMap];

        openingHoursOfDays.push({ dayOfWeek, openingHoursRanges });
    }

    return getCurrentPickupPlaceOpeningHours(
        { openingHoursOfDays, exceptionDays: packeteryExtendedPoint.exceptionDays },
        new Date(),
        timezone,
    );
};
export const isEmailTransport = (transportTypeCode: string | undefined) => transportTypeCode === 'email';
