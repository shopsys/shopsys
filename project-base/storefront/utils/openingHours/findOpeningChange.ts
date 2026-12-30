import { TypeOpeningHoursFragment } from 'graphql/requests/stores/fragments/OpeningHoursFragment.generated';
import { TypeStoreOpeningStatusEnum } from 'graphql/types';
import { isSameDayInTimezone } from 'utils/dates/startOfDayInTimezone';
import { formatTimeOfDay } from 'utils/formaters/formatDate';
import { isOpenNow, OpeningHoursOfDay, OpeningHoursRange } from 'utils/openingHours/openingHoursOfDay';

const MINUTES_IN_DAY = 24 * 60;
/** The API announces the "soon" statuses an hour ahead */
const SOON_IN_MINUTES = 60;
const START_OF_DAY = '00:00';
const END_OF_DAY = '24:00';
/** A store open around the clock is entered as 00:00-23:59 */
const LAST_MINUTE_OF_DAY = '23:59';

type Closing = {
    type: 'closing';
    closingTime: string;
    /** Null when the store does not open again on the same day */
    reopeningTime: string | null;
};

export type Opening = {
    type: 'opening';
    openingTime: string;
    openingDay: OpeningHoursOfDay;
    daysFromToday: number;
};

/** Sorts after every time of the day, unlike the midnight in the format of the API */
const getClosingTime = ({ closingTime }: OpeningHoursRange): string =>
    closingTime === START_OF_DAY ? END_OF_DAY : closingTime;

const getMinutes = (time: string): number => {
    const [hours, minutes] = time.split(':').map(Number);

    return hours * 60 + minutes;
};

const isEndOfDay = (time: string): boolean => time === END_OF_DAY || time === LAST_MINUTE_OF_DAY;

const isOpenFromMidnight = (day: OpeningHoursOfDay | undefined): boolean =>
    day?.openingHoursRanges[0]?.openingTime === START_OF_DAY;

const findClosing = (
    status: TypeStoreOpeningStatusEnum,
    [today, tomorrow]: OpeningHoursOfDay[],
    currentRange: OpeningHoursRange,
    currentTime: string,
): Closing | null => {
    const closingTime = getClosingTime(currentRange);
    const isOpenAgainAtOnce =
        today.openingHoursRanges.some(({ openingTime }) => openingTime === closingTime) ||
        (isEndOfDay(closingTime) && isOpenFromMidnight(tomorrow));
    const isClosingLate =
        status === TypeStoreOpeningStatusEnum.ClosedSoon &&
        getMinutes(closingTime) - getMinutes(currentTime) > SOON_IN_MINUTES;

    if (isOpenAgainAtOnce || isClosingLate) {
        return null;
    }

    const reopeningRange = today.openingHoursRanges.find(({ openingTime }) => openingTime > closingTime);

    return {
        type: 'closing',
        closingTime: closingTime === END_OF_DAY ? START_OF_DAY : closingTime,
        reopeningTime: reopeningRange?.openingTime ?? null,
    };
};

const findOpening = (
    status: TypeStoreOpeningStatusEnum,
    openingHoursOfDays: OpeningHoursOfDay[],
    currentTime: string,
): Opening | null => {
    for (const [daysFromToday, openingDay] of openingHoursOfDays.entries()) {
        const openingRange = openingDay.openingHoursRanges.find(
            ({ openingTime }) => daysFromToday > 0 || openingTime > currentTime,
        );

        if (openingRange === undefined) {
            continue;
        }

        const { openingTime } = openingRange;
        const minutesToOpening = daysFromToday * MINUTES_IN_DAY + getMinutes(openingTime) - getMinutes(currentTime);
        const isOpeningLate = status === TypeStoreOpeningStatusEnum.OpenSoon && minutesToOpening > SOON_IN_MINUTES;

        return isOpeningLate ? null : { type: 'opening', openingTime, openingDay, daysFromToday };
    }

    return null;
};

/**
 * Finds when the current opening status changes. The status from the API is the truth, the opening hours only add the time,
 * so nothing is returned when they do not match it (e.g. an old response) or when the time cannot be told for sure:
 * the API reports a store with overnight opening hours as closed after midnight.
 */
export const findOpeningChange = (
    { status, openingHoursOfDays }: Pick<TypeOpeningHoursFragment, 'status' | 'openingHoursOfDays'>,
    now: Date,
    timezone: string,
): Closing | Opening | null => {
    const [today, tomorrow] = openingHoursOfDays;

    if (today === undefined || !isSameDayInTimezone(new Date(today.date), now, timezone)) {
        return null;
    }

    const currentTime = formatTimeOfDay(now, timezone);
    const hasOvernightRange = today.openingHoursRanges.some((range) => getClosingTime(range) <= range.openingTime);
    const currentRange = today.openingHoursRanges.find(
        (range) => range.openingTime <= currentTime && currentTime < getClosingTime(range),
    );
    const isOpen = isOpenNow(status);
    const isStatusMatchingRanges = isOpen === (currentRange !== undefined);
    const isNonstopInLastMinute = currentTime === LAST_MINUTE_OF_DAY && isOpenFromMidnight(tomorrow);

    if (hasOvernightRange || !isStatusMatchingRanges || isNonstopInLastMinute) {
        return null;
    }

    return currentRange === undefined
        ? findOpening(status, openingHoursOfDays, currentTime)
        : findClosing(status, openingHoursOfDays, currentRange, currentTime);
};
