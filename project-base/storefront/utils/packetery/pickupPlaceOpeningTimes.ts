import { createIntlDateTimeFormatter } from 'utils/formaters/createIntlDateTimeFormatter';
import { StoreOrPacketeryPoint } from './types';

export type PickupPlaceOpeningHours = Pick<
    StoreOrPacketeryPoint['openingHours'],
    'openingHoursOfDays' | 'exceptionDays'
>;

type OpeningHoursRange = PickupPlaceOpeningHours['openingHoursOfDays'][number]['openingHoursRanges'][number];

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
 * Returns the opening hours ranges of the YYYY-MM-DD date, an exception day takes precedence over the regular day
 * of the week.
 * The closing time 23:59 is returned as 24:00, because nonstop places are stored as 00:00–23:59 and the end of a range
 * is exclusive.
 */
export const getOpeningHoursRangesOnDate = (openingHours: PickupPlaceOpeningHours, date: string): OpeningHoursRange[] =>
    getReportedOpeningHoursRangesOnDate(openingHours, date).map(({ openingTime, closingTime }) => ({
        openingTime,
        closingTime: closingTime === LAST_MINUTE_OF_DAY ? END_OF_DAY : closingTime,
    }));

const getReportedOpeningHoursRangesOnDate = (
    openingHours: PickupPlaceOpeningHours,
    date: string,
): OpeningHoursRange[] => {
    // the widget reports the exception days as date-times like 2026-12-24T00:00:00, only their dates matter
    const exceptionDay = openingHours.exceptionDays?.find(
        ({ from, to }) => from.split('T')[0] <= date && date <= (to ?? from).split('T')[0],
    );

    if (exceptionDay) {
        return exceptionDay.times.map(({ open, close }) => ({ openingTime: open, closingTime: close }));
    }

    const dayOfWeek = getIsoDayOfWeekOfDate(date);

    return (
        openingHours.openingHoursOfDays.find((openingHoursOfDay) => openingHoursOfDay.dayOfWeek === dayOfWeek)
            ?.openingHoursRanges ?? []
    );
};
