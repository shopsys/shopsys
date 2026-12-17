import { TypeListedStoreFragment } from 'graphql/requests/stores/fragments/ListedStoreFragment.generated';

/**
 * @see https://docs.packetery.com/01-pickup-point-selection/02-widget-v6.html
 */

export type PacketeryExtendedPoint = {
    id: number;
    name: string;
    country: string;
    currency: string;
    place: string;
    special: string;
    street: string;
    city: string;
    zip: string;
    gps: { lat: number; lon: number };
    packetConsignment: boolean;
    claimAssistant: boolean;
    maxWeight: number;
    error: null | 'vacation' | 'full' | 'closing' | 'technical';
    warning: null | 'almostFull';
    recommended: null | 'quick';
    isNew: boolean;
    creditCardPayment: null | boolean;
    saturdayOpenTo: number;
    sundayOpenTo: number;
    businessDaysOpenUpTo: number;
    businessDaysOpenLunchtime: boolean;
    directions: string;
    directionsCar: string;
    directionsPublic: string;
    holidayStart: null | string;
    holidayEnd: null | string;
    wheelchairAccessible: boolean;
    url: string;
    photo: { thumbnail: string; normal: string };
    openingHours: {
        compactShort: string;
        compactLong: string;
        tableLong: string;
        regular: PacketeryRegularOpeningHours;
    };
    exceptionDays: PacketeryExceptionDay[];
    pickupPointType: string;
    routingCode: string;
    carrierId: string;
    carrierPickupPointId: string;
};

export type PacketeryDayName = 'monday' | 'tuesday' | 'wednesday' | 'thursday' | 'friday' | 'saturday' | 'sunday';

/**
 * The hours of each day, e.g. "08:00–12:00, 13:00–17:00" or "nonstop"
 */
export type PacketeryRegularOpeningHours = Record<PacketeryDayName, string>;

export type PacketeryExceptionDay = {
    from: string;
    to: string | null;
    times: PacketeryTime[];
};

type PacketeryTime = {
    open: string;
    close: string;
};

type PacketeryOptions = {
    webUrl?: string;
    appIdentity?: string;
    country?: string;
    carriers?: string;
    language?: string;
    claimAssistant?: string;
    packetConsignment?: string;
    weight?: number;
};

export type PacketeryPickFunction = (
    apiKey: string,
    callback: (point: PacketeryExtendedPoint | null) => void,
    opts?: PacketeryOptions,
    inElement?: HTMLElement,
) => void;

export type StoreOrPacketeryPoint = TypeListedStoreFragment & {
    expectedDeliveryDate?: string | null;
    openingHours: TypeListedStoreFragment['openingHours'] & {
        exceptionDays?: PacketeryExceptionDay[];
        // the source of the days of a Packeta point, which are put together again when the point is shown
        regularOpeningHours?: PacketeryRegularOpeningHours;
    };
};
