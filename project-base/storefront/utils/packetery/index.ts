import { TypeStoreOpeningStatusEnum } from 'graphql/types';
import {
    PacketeryDayName,
    PacketeryExceptionDay,
    PacketeryExtendedPoint,
    PacketeryPickFunction,
    PacketeryRegularOpeningHours,
    StoreOrPacketeryPoint,
} from './types';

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
    openingHours: getPacketeryOpeningHours(
        packeteryExtendedPoint.openingHours.regular,
        packeteryExtendedPoint.exceptionDays,
    ),
    distance: null,
    specialMessage: null,
    phone: null,
    email: null,
});

/**
 * The chosen point is saved with its opening hours, so they are put together again whenever it is shown: the customer
 * may come back after the closing time, on another day or after a holiday.
 */
export const getPacketeryPointOpenNow = (packeteryPoint: StoreOrPacketeryPoint): StoreOrPacketeryPoint => {
    const { regularOpeningHours, exceptionDays } = packeteryPoint.openingHours;

    // a point saved without its regular hours can only be shown as it was saved
    if (!regularOpeningHours) {
        return packeteryPoint;
    }

    return { ...packeteryPoint, openingHours: getPacketeryOpeningHours(regularOpeningHours, exceptionDays ?? []) };
};

const DAYS_OF_WEEK: Record<PacketeryDayName, number> = {
    monday: 1,
    tuesday: 2,
    wednesday: 3,
    thursday: 4,
    friday: 5,
    saturday: 6,
    sunday: 7,
};

/**
 * The days of the coming week starting with today, where a holiday or another change of the opening hours replaces
 * the regular hours of its days; the status comes from today's hours.
 */
const getPacketeryOpeningHours = (
    regularOpeningHours: PacketeryRegularOpeningHours,
    allExceptionDays: PacketeryExceptionDay[],
): StoreOrPacketeryPoint['openingHours'] => {
    const today = new Date();
    const todayIsoDate = getLocalIsoDate(today);
    // the exceptions that are over are not shown anymore
    const exceptionDays = allExceptionDays.filter(({ from, to }) => (to ?? from).slice(0, 10) >= todayIsoDate);
    const getDaysFromToday = (day: PacketeryDayName) => (DAYS_OF_WEEK[day] - today.getDay() + 7) % 7;

    const getOpeningHoursOfDay = (day: PacketeryDayName) => {
        const date = new Date(today);
        date.setDate(today.getDate() + getDaysFromToday(day));
        // the local midnight, a fixed offset would shift the date to the previous day outside the summer time
        date.setHours(0, 0, 0, 0);
        const isoDate = getLocalIsoDate(date);
        const exceptionDay = exceptionDays.find((exceptionDay) => isDateInExceptionDay(isoDate, exceptionDay));

        return {
            date: date.toISOString(),
            dayOfWeek: DAYS_OF_WEEK[day],
            openingHoursRanges: exceptionDay
                ? exceptionDay.times.map(({ open, close }) => ({ openingTime: open, closingTime: close }))
                : parseOpeningHours(regularOpeningHours[day]),
        };
    };

    const openingHoursOfDays = (Object.keys(regularOpeningHours) as PacketeryDayName[])
        .sort((a, b) => getDaysFromToday(a) - getDaysFromToday(b))
        .map(getOpeningHoursOfDay);
    const todayOpeningHoursRanges = openingHoursOfDays[0]?.openingHoursRanges ?? [];

    return {
        status: isOpenNow(todayOpeningHoursRanges)
            ? TypeStoreOpeningStatusEnum.Open
            : TypeStoreOpeningStatusEnum.Closed,
        dayOfWeek: today.getDay(),
        openingHoursOfDays,
        exceptionDays,
        regularOpeningHours,
    };
};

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
