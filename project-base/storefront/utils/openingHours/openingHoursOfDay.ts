import { TypeListedStoreFragment } from 'graphql/requests/stores/fragments/ListedStoreFragment.generated';
import { TypeStoreOpeningStatusEnum } from 'graphql/types';
import { getIsoDayOfWeekInTimezone, isSameDayInTimezone } from 'utils/dates/startOfDayInTimezone';

export type OpeningHoursOfDay = TypeListedStoreFragment['openingHours']['openingHoursOfDays'][number];

export type OpeningHoursRange = OpeningHoursOfDay['openingHoursRanges'][number];

export const isOpenNow = (status: TypeStoreOpeningStatusEnum): boolean =>
    status === TypeStoreOpeningStatusEnum.Open || status === TypeStoreOpeningStatusEnum.ClosedSoon;

const isClosingAfterMidnight = ({ openingTime, closingTime }: OpeningHoursRange): boolean => closingTime <= openingTime;

/**
 * Finds today with the ranges that have not ended yet, after the last of them the next day with any opening hours;
 * the time is compared in the 24-hour format of the API, e.g. "07:00"
 */
export const findNearestOpeningDay = (
    [today, ...nextDays]: OpeningHoursOfDay[],
    currentTime: string,
): OpeningHoursOfDay | null => {
    const remainingRanges =
        today?.openingHoursRanges.filter((range) => isClosingAfterMidnight(range) || range.closingTime > currentTime) ??
        [];

    if (remainingRanges.length > 0) {
        return { ...today, openingHoursRanges: remainingRanges };
    }

    return nextDays.find(({ openingHoursRanges }) => openingHoursRanges.length > 0) ?? null;
};

export const findOpeningHoursOfDate = (
    openingHoursOfDays: OpeningHoursOfDay[],
    date: Date,
    timezone: string,
): OpeningHoursOfDay | null =>
    openingHoursOfDays.find((openingHoursOfDay) =>
        isSameDayInTimezone(new Date(openingHoursOfDay.date), date, timezone),
    ) ?? null;

/**
 * The API provides only the following 7 days, so a farther date has the regular opening hours of the same day of the week
 * (without the closed days of that specific date)
 */
export const findRegularOpeningHoursOfDate = (
    openingHoursOfDays: OpeningHoursOfDay[],
    date: Date,
    timezone: string,
): OpeningHoursOfDay | null => {
    const dayOfWeek = getIsoDayOfWeekInTimezone(date, timezone);

    return openingHoursOfDays.find((openingHoursOfDay) => openingHoursOfDay.dayOfWeek === dayOfWeek) ?? null;
};
