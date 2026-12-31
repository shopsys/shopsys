import { OpeningHoursOfDay } from 'utils/openingHours/openingHoursOfDay';
import { getPickupPlaceOpeningStatus } from './getPickupPlaceOpeningStatus';
import {
    addDaysToDate,
    getDateAndTimeInTimezone,
    getDisplayedOpeningHoursRangesOnDate,
    getExceptionDayDates,
    getIsoDayOfWeekOfDate,
    getRegularOpeningHoursOfDays,
    PickupPlaceOpeningHours,
} from './pickupPlaceOpeningTimes';
import { StoreOrPacketeryPoint } from './types';

const DAYS_FROM_TODAY = [0, 1, 2, 3, 4, 5, 6];

/**
 * Returns the opening hours as they apply now: the opening status, the current day of the week, the seven days
 * from today with the hours of the exception days and the exception days that have not passed yet
 */
export const getCurrentPickupPlaceOpeningHours = (
    openingHours: PickupPlaceOpeningHours,
    now: Date,
    timezone: string,
): StoreOrPacketeryPoint['openingHours'] => {
    // today is the date in the display timezone, the same one the opening status is evaluated in
    const { date: today } = getDateAndTimeInTimezone(now, timezone);
    const regularOpeningHoursOfDays = getRegularOpeningHoursOfDays(openingHours);
    // a pickup place restored from an older order has no opening hours, so its days are unknown, not closed
    const hasKnownOpeningHours = regularOpeningHoursOfDays.length > 0;

    const getOpeningHoursOfDay = (daysFromToday: number): OpeningHoursOfDay => {
        const date = addDaysToDate(today, daysFromToday);

        return {
            // noon UTC keeps the date when formatted in a display timezone less than 12 hours ahead of UTC
            date: `${date}T12:00:00.000Z`,
            dayOfWeek: getIsoDayOfWeekOfDate(date),
            openingHoursRanges: getDisplayedOpeningHoursRangesOnDate(openingHours, date),
        };
    };

    return {
        status: getPickupPlaceOpeningStatus(openingHours, now, timezone),
        dayOfWeek: getIsoDayOfWeekOfDate(today),
        openingHoursOfDays: hasKnownOpeningHours ? DAYS_FROM_TODAY.map(getOpeningHoursOfDay) : [],
        exceptionDays: openingHours.exceptionDays?.filter(
            (exceptionDay) => getExceptionDayDates(exceptionDay).lastDate >= today,
        ),
        regularOpeningHoursOfDays,
    };
};
