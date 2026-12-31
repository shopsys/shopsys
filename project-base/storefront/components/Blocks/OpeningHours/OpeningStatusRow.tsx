import { TIDs } from 'cypress/tids';
import { ReactNode } from 'react';
import { isSameDayInTimezone } from 'utils/dates/startOfDayInTimezone';
import { useDisplayTimezone } from 'utils/formatting/useDisplayTimezone';
import { useFormatDate } from 'utils/formatting/useFormatDate';
import {
    findNearestOpeningDay,
    findOpeningHoursOfDate,
    findRegularOpeningHoursOfDate,
    isOpenNow,
    OpeningHoursOfDay,
    OpeningHoursRange,
} from 'utils/openingHours/openingHoursOfDay';
import { applyExceptionDay } from 'utils/packetery/applyExceptionDay';
import { StoreOrPacketeryPoint } from 'utils/packetery/types';
import { twMergeCustom } from 'utils/twMerge';
import { useCurrentMinute } from 'utils/useCurrentMinute';
import { OpeningHoursRanges } from './OpeningHoursRanges';
import { OpeningStatus } from './OpeningStatus';
import { useOpeningDayName } from './useOpeningDayName';

type OpeningStatusRowProps = {
    openingHours: StoreOrPacketeryPoint['openingHours'];
    /** Undefined when no pickup is planned, null when its date is not known */
    pickupDate?: Date | null;
    /** Shown when there is nothing to say about the opening hours, e.g. for an unknown date of the pickup */
    fallback?: ReactNode;
};

/**
 * The current opening status with the rest of the opening hours of today, or with the next open day once the store has closed.
 * The status says nothing about a pickup on another day, so such a pickup has only the opening hours of its day.
 */
export const OpeningStatusRow: FC<OpeningStatusRowProps> = ({
    openingHours,
    pickupDate,
    fallback = null,
    className,
}) => {
    const timezone = useDisplayTimezone();
    const currentMinute = useCurrentMinute();
    const isPickupToday =
        !!pickupDate && currentMinute !== null && isSameDayInTimezone(pickupDate, new Date(currentMinute), timezone);
    const isCurrentStatusRelevant = pickupDate === undefined || isPickupToday;
    // the API knows nothing about the Packeta points and their exception days, so their current status is not known
    const isStatusVisible = isCurrentStatusRelevant && !('exceptionDays' in openingHours);
    const displayedDay = useDisplayedOpeningDay(openingHours, isCurrentStatusRelevant ? undefined : pickupDate);

    if (!isStatusVisible && displayedDay === null) {
        return fallback;
    }

    return (
        <span className={twMergeCustom('flex min-h-5 items-center gap-2 text-xs', className)}>
            {isStatusVisible && (
                <span className="shrink-0" data-tid={TIDs.store_opening_status}>
                    <OpeningStatus status={openingHours.status} />
                </span>
            )}

            {displayedDay !== null && (
                <span data-tid={TIDs.store_opening_hours}>
                    {displayedDay.name} <OpeningHoursRanges ranges={displayedDay.openingHoursRanges} />
                </span>
            )}
        </span>
    );
};

const useDisplayedOpeningDay = (
    { openingHoursOfDays, status, dayOfWeek: currentDayOfWeek, exceptionDays }: StoreOrPacketeryPoint['openingHours'],
    pickupDate: Date | null | undefined,
): { name: string; openingHoursRanges: OpeningHoursRange[] } | null => {
    const { formatTimeOfDay } = useFormatDate();
    const timezone = useDisplayTimezone();
    const currentMinute = useCurrentMinute();
    const getOpeningDayName = useOpeningDayName();

    const findNearestDay = (): OpeningHoursOfDay | null => {
        // the server does not know the time of the visitor, so it would also send the hours that are already over
        if (currentMinute === null) {
            return null;
        }

        const now = new Date(currentMinute);
        const today = openingHoursOfDays[0];

        // a page left open overnight or a remembered Packeta point still has the days of the previous day
        if (today === undefined || !isSameDayInTimezone(new Date(today.date), now, timezone)) {
            return null;
        }

        const days = openingHoursOfDays.map((day) =>
            applyExceptionDay(day, exceptionDays, new Date(day.date), timezone),
        );
        const nearestDay = findNearestOpeningDay(days, formatTimeOfDay(now));
        const isNearestDayToday = nearestDay?.date === today.date;

        // an older response may still say that the store is open, which does not match the hours of the next day
        return isOpenNow(status) && !isNearestDayToday ? null : nearestDay;
    };

    if (pickupDate === null) {
        return null;
    }

    const dayOfFollowingWeek =
        pickupDate === undefined ? findNearestDay() : findOpeningHoursOfDate(openingHoursOfDays, pickupDate, timezone);
    const regularDay =
        dayOfFollowingWeek === null && pickupDate !== undefined
            ? findRegularOpeningHoursOfDate(openingHoursOfDays, pickupDate, timezone)
            : null;
    const openingHoursOfDay = dayOfFollowingWeek ?? regularDay;

    if (openingHoursOfDay === null) {
        return null;
    }

    const { dayOfWeek, openingHoursRanges } = pickupDate
        ? applyExceptionDay(openingHoursOfDay, exceptionDays, pickupDate, timezone)
        : openingHoursOfDay;

    if (openingHoursRanges.length === 0) {
        return null;
    }

    return {
        name: getOpeningDayName(dayOfWeek, regularDay === null ? currentDayOfWeek : null),
        openingHoursRanges,
    };
};
