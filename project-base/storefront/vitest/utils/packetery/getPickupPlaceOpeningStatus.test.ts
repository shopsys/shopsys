import { TypeStoreOpeningStatusEnum } from 'graphql/types';
import { getPickupPlaceOpeningStatus } from 'utils/packetery/getPickupPlaceOpeningStatus';
import { PickupPlaceOpeningHours } from 'utils/packetery/pickupPlaceOpeningTimes';
import { describe, expect, it } from 'vitest';

const TIMEZONE = 'Europe/Prague';

const workingDayRanges = [
    { openingTime: '08:00', closingTime: '12:00' },
    { openingTime: '13:00', closingTime: '17:00' },
];

// open on working days with a lunch break, closed at the weekend and on 4 December
const openingHours = {
    openingHoursOfDays: [
        ...[1, 2, 3, 4, 5].map((dayOfWeek) => ({ dayOfWeek, openingHoursRanges: workingDayRanges })),
        { dayOfWeek: 6, openingHoursRanges: [] },
        { dayOfWeek: 7, openingHoursRanges: [] },
    ],
    exceptionDays: [{ from: '2026-12-04T00:00:00', to: null, times: [] }],
} as unknown as PickupPlaceOpeningHours;

// the way the mapping of the widget data represents a nonstop place
const nonstopOpeningHours = {
    openingHoursOfDays: [1, 2, 3, 4, 5, 6, 7].map((dayOfWeek) => ({
        dayOfWeek,
        openingHoursRanges: [{ openingTime: '00:00', closingTime: '23:59' }],
    })),
    exceptionDays: [{ from: '2026-12-04T00:00:00', to: null, times: [] }],
} as unknown as PickupPlaceOpeningHours;

describe('getPickupPlaceOpeningStatus', () => {
    // the times are in UTC, Prague is an hour ahead in winter
    it.each([
        ['open', '2026-11-27T09:00:00Z', TypeStoreOpeningStatusEnum.Open],
        ['closing for the lunch break within an hour', '2026-11-27T10:30:00Z', TypeStoreOpeningStatusEnum.ClosedSoon],
        ['opening after the lunch break within an hour', '2026-11-27T11:30:00Z', TypeStoreOpeningStatusEnum.OpenSoon],
        ['closed for the day', '2026-11-27T17:00:00Z', TypeStoreOpeningStatusEnum.Closed],
        [
            'closed on a regularly open day by an exception day',
            '2026-12-04T09:00:00Z',
            TypeStoreOpeningStatusEnum.Closed,
        ],
        // 08:30 in Prague, it would still be 07:30 in UTC
        ['open by the time in the given timezone', '2026-11-27T07:30:00Z', TypeStoreOpeningStatusEnum.Open],
    ])('returns the status of a place %s', (_, now, expectedStatus) => {
        expect(getPickupPlaceOpeningStatus(openingHours, new Date(now), TIMEZONE)).toBe(expectedStatus);
    });

    it.each([
        ['open an hour before the last minute of the day', '2026-11-27T21:59:00Z', TypeStoreOpeningStatusEnum.Open],
        ['open in the last minute of the day', '2026-11-27T22:59:00Z', TypeStoreOpeningStatusEnum.Open],
        ['closing at midnight before a closed day', '2026-12-03T22:59:00Z', TypeStoreOpeningStatusEnum.ClosedSoon],
    ])('returns the status of a nonstop place %s', (_, now, expectedStatus) => {
        expect(getPickupPlaceOpeningStatus(nonstopOpeningHours, new Date(now), TIMEZONE)).toBe(expectedStatus);
    });
});
