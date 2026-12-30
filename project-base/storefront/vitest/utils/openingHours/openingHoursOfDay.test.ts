import { TypeStoreOpeningStatusEnum } from 'graphql/types';
import {
    findNearestOpeningDay,
    findOpeningHoursOfDate,
    findRegularOpeningHoursOfDate,
    isOpenNow,
    OpeningHoursOfDay,
} from 'utils/openingHours/openingHoursOfDay';
import { describe, expect, test } from 'vitest';

const createOpeningHoursOfDay = (date: string, dayOfWeek: number): OpeningHoursOfDay => ({
    date,
    dayOfWeek,
    openingHoursRanges: [{ openingTime: '08:00', closingTime: '18:00' }],
});

describe('isOpenNow', () => {
    test.each([
        [TypeStoreOpeningStatusEnum.Open, true],
        [TypeStoreOpeningStatusEnum.ClosedSoon, true],
        [TypeStoreOpeningStatusEnum.OpenSoon, false],
        [TypeStoreOpeningStatusEnum.Closed, false],
    ])('takes a store with the status %s as open: %s', (status, isOpen) => {
        expect(isOpenNow(status)).toBe(isOpen);
    });
});

describe('findNearestOpeningDay', () => {
    const today: OpeningHoursOfDay = {
        date: '2026-07-18T00:00:00',
        dayOfWeek: 6,
        openingHoursRanges: [
            { openingTime: '07:00', closingTime: '11:00' },
            { openingTime: '13:00', closingTime: '17:00' },
        ],
    };
    const closedSunday: OpeningHoursOfDay = { date: '2026-07-19T00:00:00', dayOfWeek: 7, openingHoursRanges: [] };
    const monday = createOpeningHoursOfDay('2026-07-20T00:00:00', 1);
    const week = [today, closedSunday, monday];

    test.each([
        ['06:30', today.openingHoursRanges],
        ['09:00', today.openingHoursRanges],
        ['11:00', [today.openingHoursRanges[1]]],
        ['11:30', [today.openingHoursRanges[1]]],
        ['16:59', [today.openingHoursRanges[1]]],
    ])('takes only the ranges of today that have not ended yet, at %s', (time, remainingRanges) => {
        expect(findNearestOpeningDay(week, time)).toEqual({ ...today, openingHoursRanges: remainingRanges });
    });

    test.each(['17:00', '23:30'])('skips the closed days after the last closing time, at %s', (time) => {
        expect(findNearestOpeningDay(week, time)).toBe(monday);
    });

    test('stays on today when the store closes at midnight', () => {
        const todayUntilMidnight = { ...today, openingHoursRanges: [{ openingTime: '18:00', closingTime: '00:00' }] };

        expect(findNearestOpeningDay([todayUntilMidnight, monday], '20:00')).toEqual(todayUntilMidnight);
    });

    test('finds nothing when the store does not open in the following week', () => {
        expect(findNearestOpeningDay([closedSunday, closedSunday], '09:00')).toBeNull();
        expect(findNearestOpeningDay([], '09:00')).toBeNull();
    });
});

describe('opening hours of a date', () => {
    const TIMEZONE = 'Europe/Prague';
    // midnights in Prague
    const week = [
        createOpeningHoursOfDay('2026-07-15T22:00:00Z', 4),
        createOpeningHoursOfDay('2026-07-16T22:00:00Z', 5),
        createOpeningHoursOfDay('2026-07-17T22:00:00Z', 6),
    ];

    test('finds the day of the exact date in the timezone of the store', () => {
        expect(findOpeningHoursOfDate(week, new Date('2026-07-16T22:00:00Z'), TIMEZONE)).toBe(week[1]);
        expect(findOpeningHoursOfDate(week, new Date('2026-07-17T21:59:00Z'), TIMEZONE)).toBe(week[1]);
    });

    test('takes the regular opening hours of the same day of the week for a date beyond the provided days', () => {
        const fridayOfNextWeek = new Date('2026-07-23T22:00:00Z');

        expect(findOpeningHoursOfDate(week, fridayOfNextWeek, TIMEZONE)).toBeNull();
        expect(findRegularOpeningHoursOfDate(week, fridayOfNextWeek, TIMEZONE)).toBe(week[1]);
    });

    test('finds nothing when no day matches at all', () => {
        expect(findRegularOpeningHoursOfDate(week, new Date('2026-07-20T12:00:00Z'), TIMEZONE)).toBeNull();
    });
});
