import { createIntlDateTimeFormatter } from 'utils/formaters/createIntlDateTimeFormatter';

/** Returns the UTC midnight of the day the date falls on in the timezone, so the days can be compared and counted */
export const getStartOfDayInTimezone = (date: Date, timezone: string): Date => {
    // en-CA formats the date as YYYY-MM-DD
    const dateString = createIntlDateTimeFormatter(
        { year: 'numeric', month: '2-digit', day: '2-digit' },
        timezone,
        'en-CA',
    ).format(date);

    return new Date(`${dateString}T00:00:00Z`);
};

export const isSameDayInTimezone = (firstDate: Date, secondDate: Date, timezone: string): boolean =>
    getStartOfDayInTimezone(firstDate, timezone).getTime() === getStartOfDayInTimezone(secondDate, timezone).getTime();

/** Returns 1 for Monday and 7 for Sunday */
export const getIsoDayOfWeekInTimezone = (date: Date, timezone: string): number =>
    getStartOfDayInTimezone(date, timezone).getUTCDay() || 7;
