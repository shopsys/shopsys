import { TypeOpeningHours, TypeStoreOpeningStatusEnum } from 'graphql/types';
import { PacketeryExceptionDay, PacketeryExtendedPoint, PacketeryPickFunction, StoreOrPacketeryPoint } from './types';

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

export const mapPacketeryExtendedPoint = (packeteryExtendedPoint: PacketeryExtendedPoint): StoreOrPacketeryPoint => ({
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
    openingHours: mapPacketeryOpeningHoursToInternalOpeningHours(packeteryExtendedPoint),
    distance: null,
    specialMessage: null,
    phone: null,
    email: null,
});

const mapPacketeryOpeningHoursToInternalOpeningHours = (
    packeteryExtendedPoint: PacketeryExtendedPoint,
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

    const internalOpeningHours: TypeOpeningHours = {
        // set from today's hours once the days are known
        status: TypeStoreOpeningStatusEnum.Closed,
        dayOfWeek: new Date().getDay(),
        openingHoursOfDays: [],
    };

    const parseTimeRange = (range: string) => {
        const [openingTime, closingTime] = range.split('–');
        return { openingTime, closingTime };
    };

    const parseOpeningHours = (hours: string) => {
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

    // a holiday or another change of the opening hours replaces the regular hours of its days
    const getExceptionDay = (isoDate: string) =>
        packeteryExtendedPoint.exceptionDays.find((exceptionDay) => isDateInExceptionDay(isoDate, exceptionDay));

    // Process regular hours and fill internalOpeningHours
    for (const [day, hours] of Object.entries(packeteryExtendedPoint.openingHours.regular)) {
        const date = new Date();
        date.setDate(date.getDate() + ((daysMap[day as keyof typeof daysMap] - date.getDay() + 7) % 7));
        const isoDate = getLocalIsoDate(date);
        const exceptionDay = getExceptionDay(isoDate);
        const openingHoursRanges = exceptionDay
            ? exceptionDay.times.map(({ open, close }) => ({ openingTime: open, closingTime: close }))
            : parseOpeningHours(hours as string);

        internalOpeningHours.openingHoursOfDays.push({
            date: `${isoDate}T00:00:00+02:00`,
            dayOfWeek: daysMap[day as keyof typeof daysMap],
            openingHoursRanges,
        });
    }

    // Sort the days so that the current day is first and the rest follow sequentially
    const currentDayOfWeek = new Date().getDay();
    internalOpeningHours.openingHoursOfDays.sort((a, b) => {
        return ((a.dayOfWeek - currentDayOfWeek + 7) % 7) - ((b.dayOfWeek - currentDayOfWeek + 7) % 7);
    });

    const todayOpeningHoursRanges = internalOpeningHours.openingHoursOfDays[0]?.openingHoursRanges ?? [];
    const status = isOpenNow(todayOpeningHoursRanges)
        ? TypeStoreOpeningStatusEnum.Open
        : TypeStoreOpeningStatusEnum.Closed;

    return { ...internalOpeningHours, status, exceptionDays: packeteryExtendedPoint.exceptionDays };
};

// the calendar date of the customer, toISOString() would give the previous day shortly after a local midnight east of UTC
const getLocalIsoDate = (date: Date) =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

// an exception without an end applies to its first day only; the dates start with YYYY-MM-DD
const isDateInExceptionDay = (isoDate: string, { from, to }: PacketeryExceptionDay) =>
    isoDate >= from.slice(0, 10) && isoDate <= (to ?? from).slice(0, 10);

const getCurrentTime = () => {
    const now = new Date();

    return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
};

// the times are HH:MM strings, so they compare as text
const isOpenNow = (openingHoursRanges: { openingTime: string; closingTime: string }[]) => {
    const currentTime = getCurrentTime();

    return openingHoursRanges.some(
        ({ openingTime, closingTime }) => openingTime <= currentTime && currentTime < closingTime,
    );
};
export const isEmailTransport = (transportTypeCode: string | undefined) => transportTypeCode === 'email';
