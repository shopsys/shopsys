import { getStartOfDayInTimezone } from 'utils/dates/startOfDayInTimezone';
import { OpeningHoursOfDay } from 'utils/openingHours/openingHoursOfDay';
import { findExceptionDay } from './findExceptionDay';
import { StoreOrPacketeryPoint } from './types';

/** Replaces the regular opening hours of the day by those of an exception day of a Packeta point, if the date falls on it */
export const applyExceptionDay = (
    openingHoursOfDay: OpeningHoursOfDay,
    exceptionDays: StoreOrPacketeryPoint['openingHours']['exceptionDays'],
    date: Date,
    timezone: string,
): OpeningHoursOfDay => {
    const formattedDate = getStartOfDayInTimezone(date, timezone).toISOString().split('T')[0];
    const exceptionDay = findExceptionDay(exceptionDays, formattedDate);

    if (exceptionDay === null) {
        return openingHoursOfDay;
    }

    return {
        ...openingHoursOfDay,
        openingHoursRanges: exceptionDay.times.map(({ open, close }) => ({ openingTime: open, closingTime: close })),
    };
};
