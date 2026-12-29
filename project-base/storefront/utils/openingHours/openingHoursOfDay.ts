import { TypeListedStoreFragment } from 'graphql/requests/stores/fragments/ListedStoreFragment.generated';
import { TypeStoreOpeningStatusEnum } from 'graphql/types';

export type OpeningHoursOfDay = TypeListedStoreFragment['openingHours']['openingHoursOfDays'][number];

export const isSameLocalDay = (first: Date, second: Date): boolean =>
    first.getFullYear() === second.getFullYear() &&
    first.getMonth() === second.getMonth() &&
    first.getDate() === second.getDate();

export const getIsoDayOfWeek = (date: Date): number => ((date.getDay() + 6) % 7) + 1;

export const isOpenNow = (status: TypeStoreOpeningStatusEnum): boolean =>
    status === TypeStoreOpeningStatusEnum.Open || status === TypeStoreOpeningStatusEnum.ClosedSoon;

/**
 * Finds today until the last closing time, then the next day with any opening hours;
 * the time is compared in the 24-hour format of the API, e.g. "07:00"
 */
export const findNearestOpeningDay = (
    [today, ...nextDays]: OpeningHoursOfDay[],
    currentTime: string,
): OpeningHoursOfDay | null => {
    const isOpenLaterToday = today?.openingHoursRanges.some(({ openingTime, closingTime }) => {
        const isClosingAfterMidnight = closingTime <= openingTime;

        return isClosingAfterMidnight || closingTime > currentTime;
    });

    if (isOpenLaterToday) {
        return today;
    }

    return nextDays.find(({ openingHoursRanges }) => openingHoursRanges.length > 0) ?? null;
};

/**
 * Finds the opening hours of the given date; the API provides only the following 7 days,
 * so a farther date falls back to the same day of the week (without the closed days
 * of that specific date)
 */
export const findOpeningHoursOfDayForDate = (
    openingHoursOfDays: OpeningHoursOfDay[],
    date: Date,
): OpeningHoursOfDay | null => {
    const exactDay = openingHoursOfDays.find((openingHoursOfDay) =>
        isSameLocalDay(new Date(openingHoursOfDay.date), date),
    );

    if (exactDay !== undefined) {
        return exactDay;
    }

    const dayOfWeek = getIsoDayOfWeek(date);

    return openingHoursOfDays.find((openingHoursOfDay) => openingHoursOfDay.dayOfWeek === dayOfWeek) ?? null;
};
