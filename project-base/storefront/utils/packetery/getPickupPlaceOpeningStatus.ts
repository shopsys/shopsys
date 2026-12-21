import { TypeStoreOpeningStatusEnum } from 'graphql/types';
import {
    getDateAndTimeInTimezone,
    getOpeningHoursRangesOnDate,
    PickupPlaceOpeningHours,
} from './pickupPlaceOpeningTimes';

const ONE_HOUR_IN_MILLISECONDS = 60 * 60 * 1000;

/**
 * Returns the opening status of the pickup place by the same rule the API applies to stores,
 * "soon" means within an hour
 */
export const getPickupPlaceOpeningStatus = (
    openingHours: PickupPlaceOpeningHours,
    now: Date,
    timezone: string,
): TypeStoreOpeningStatusEnum => {
    const isOpenNow = isOpenAt(openingHours, now, timezone);
    const isOpenInOneHour = isOpenAt(openingHours, new Date(now.getTime() + ONE_HOUR_IN_MILLISECONDS), timezone);

    if (isOpenNow) {
        return isOpenInOneHour ? TypeStoreOpeningStatusEnum.Open : TypeStoreOpeningStatusEnum.ClosedSoon;
    }

    return isOpenInOneHour ? TypeStoreOpeningStatusEnum.OpenSoon : TypeStoreOpeningStatusEnum.Closed;
};

const isOpenAt = (openingHours: PickupPlaceOpeningHours, moment: Date, timezone: string): boolean => {
    const { date, time } = getDateAndTimeInTimezone(moment, timezone);

    // the widget reports the times as zero-padded HH:MM, so they compare as strings
    return getOpeningHoursRangesOnDate(openingHours, date).some(
        ({ openingTime, closingTime }) => openingTime <= time && time < closingTime,
    );
};
