import { createIntlDateTimeFormatter } from 'utils/formaters/createIntlDateTimeFormatter';
import { PacketeryExceptionDay, RegularOpeningHoursOfDay, StoreOrPacketeryPoint } from './types';

export type PickupPlaceOpeningHours = Pick<
    StoreOrPacketeryPoint['openingHours'],
    'exceptionDays' | 'regularOpeningHoursOfDays'
> & {
    openingHoursOfDays: RegularOpeningHoursOfDay[];
};

type OpeningHoursRange = RegularOpeningHoursOfDay['openingHoursRanges'][number];

const LAST_MINUTE_OF_DAY = '23:59';
const END_OF_DAY = '24:00';

/**
 * Returns the YYYY-MM-DD date and the HH:MM time of the moment in the timezone
 */
export const getDateAndTimeInTimezone = (moment: Date, timezone: string): { date: string; time: string } => {
    // en-CA formats the date as YYYY-MM-DD
    const dateFormatter = createIntlDateTimeFormatter(
        { year: 'numeric', month: '2-digit', day: '2-digit' },
        timezone,
        'en-CA',
    );
    const timeFormatter = createIntlDateTimeFormatter(
        { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' },
        timezone,
        'en-GB',
    );

    return { date: dateFormatter.format(moment), time: timeFormatter.format(moment) };
};

/**
 * Returns the day of the week of the YYYY-MM-DD date, 1 for Monday to 7 for Sunday
 */
export const getIsoDayOfWeekOfDate = (date: string): number => new Date(`${date}T00:00:00Z`).getUTCDay() || 7;

/**
 * Returns the YYYY-MM-DD date the given number of days after the YYYY-MM-DD date
 */
export const addDaysToDate = (date: string, days: number): string => {
    const shiftedDate = new Date(`${date}T00:00:00Z`);
    shiftedDate.setUTCDate(shiftedDate.getUTCDate() + days);

    return shiftedDate.toISOString().split('T')[0];
};

/**
 * Returns the first and the last YYYY-MM-DD date of the exception day,
 * the widget reports them as date-times like 2026-12-24T00:00:00 and only their dates matter
 */
export const getExceptionDayDates = ({ from, to }: PacketeryExceptionDay): { firstDate: string; lastDate: string } => ({
    firstDate: from.split('T')[0],
    lastDate: (to ?? from).split('T')[0],
});

/**
 * Returns the opening hours of the days of the week without the exception days. The days themselves are regular
 * for a point just reported by the widget and for one stored before the regular hours were kept separately.
 */
export const getRegularOpeningHoursOfDays = (openingHours: PickupPlaceOpeningHours): RegularOpeningHoursOfDay[] =>
    openingHours.regularOpeningHoursOfDays ?? openingHours.openingHoursOfDays;

/**
 * Returns the opening hours ranges of the YYYY-MM-DD date for comparing with a time.
 * The closing time 23:59 is returned as 24:00, because nonstop places are stored as 00:00–23:59 and the end of a range
 * is exclusive.
 */
export const getOpeningHoursRangesOnDate = (openingHours: PickupPlaceOpeningHours, date: string): OpeningHoursRange[] =>
    getDisplayedOpeningHoursRangesOnDate(openingHours, date).map(({ openingTime, closingTime }) => ({
        openingTime,
        closingTime: closingTime === LAST_MINUTE_OF_DAY ? END_OF_DAY : closingTime,
    }));

/**
 * Returns the opening hours ranges of the YYYY-MM-DD date as the customer sees them, an exception day takes precedence
 * over the regular day of the week and the days the widget leaves out are closed
 */
export const getDisplayedOpeningHoursRangesOnDate = (
    openingHours: PickupPlaceOpeningHours,
    date: string,
): OpeningHoursRange[] => {
    const isExceptionDayOnDate = (exceptionDay: PacketeryExceptionDay): boolean => {
        const { firstDate, lastDate } = getExceptionDayDates(exceptionDay);

        return firstDate <= date && date <= lastDate;
    };

    const exceptionDay = openingHours.exceptionDays?.find(isExceptionDayOnDate);

    if (exceptionDay) {
        return exceptionDay.times.map(({ open, close }) => ({ openingTime: open, closingTime: close }));
    }

    const dayOfWeek = getIsoDayOfWeekOfDate(date);
    const regularOpeningHoursOfDay = getRegularOpeningHoursOfDays(openingHours).find(
        (openingHoursOfDay) => openingHoursOfDay.dayOfWeek === dayOfWeek,
    );

    return regularOpeningHoursOfDay?.openingHoursRanges ?? [];
};
