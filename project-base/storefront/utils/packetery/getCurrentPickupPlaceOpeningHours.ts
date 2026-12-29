import { getPickupPlaceOpeningStatus } from './getPickupPlaceOpeningStatus';
import {
    getDateAndTimeInTimezone,
    getExceptionDayDates,
    getIsoDayOfWeekOfDate,
    PickupPlaceOpeningHours,
} from './pickupPlaceOpeningTimes';
import { StoreOrPacketeryPoint } from './types';

type OpeningHoursOfDay = StoreOrPacketeryPoint['openingHours']['openingHoursOfDays'][number];

const DAYS_FROM_TODAY = [0, 1, 2, 3, 4, 5, 6];

/**
 * Returns the opening hours as they apply now: the opening status, the current day of the week, the seven days
 * from today and the exception days that have not passed yet
 */
export const getCurrentPickupPlaceOpeningHours = (
    openingHours: PickupPlaceOpeningHours,
    now: Date,
    timezone: string,
): StoreOrPacketeryPoint['openingHours'] => {
    // today is the date in the display timezone, the same one the opening status is evaluated in
    const { date: today } = getDateAndTimeInTimezone(now, timezone);
    const currentDayOfWeek = getIsoDayOfWeekOfDate(today);
    // a pickup place restored from an older order has no opening hours, so its days are unknown, not closed
    const hasKnownOpeningHours = openingHours.openingHoursOfDays.length > 0;

    const getOpeningHoursOfDay = (daysFromToday: number): OpeningHoursOfDay => {
        // noon UTC keeps the date when formatted in a display timezone less than 12 hours ahead of UTC
        const date = new Date(`${today}T12:00:00Z`);
        date.setUTCDate(date.getUTCDate() + daysFromToday);

        const dayOfWeek = ((currentDayOfWeek - 1 + daysFromToday) % 7) + 1;
        const storedOpeningHoursOfDay = openingHours.openingHoursOfDays.find((day) => day.dayOfWeek === dayOfWeek);

        return {
            date: date.toISOString(),
            dayOfWeek,
            // the widget leaves out the days the pickup place is closed on
            openingHoursRanges: storedOpeningHoursOfDay?.openingHoursRanges ?? [],
        };
    };

    return {
        status: getPickupPlaceOpeningStatus(openingHours, now, timezone),
        dayOfWeek: currentDayOfWeek,
        openingHoursOfDays: hasKnownOpeningHours ? DAYS_FROM_TODAY.map(getOpeningHoursOfDay) : [],
        exceptionDays: openingHours.exceptionDays?.filter(
            (exceptionDay) => getExceptionDayDates(exceptionDay).lastDate >= today,
        ),
    };
};
