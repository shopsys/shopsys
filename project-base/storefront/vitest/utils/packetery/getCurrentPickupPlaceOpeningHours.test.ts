import { TypeStoreOpeningStatusEnum } from 'graphql/types';
import { getCurrentPickupPlaceOpeningHours } from 'utils/packetery/getCurrentPickupPlaceOpeningHours';
import { StoreOrPacketeryPoint } from 'utils/packetery/types';
import { describe, expect, it } from 'vitest';

const TIMEZONE = 'Europe/Prague';

const REGULAR_RANGES = [{ openingTime: '08:00', closingTime: '18:00' }];

// open on weekdays 08:00-18:00, stored on Friday 2026-11-27 at 10:00 before the regular hours were kept separately
const storedOpeningHours: StoreOrPacketeryPoint['openingHours'] = {
    status: TypeStoreOpeningStatusEnum.Open,
    dayOfWeek: 5,
    openingHoursOfDays: [5, 6, 7, 1, 2, 3, 4].map((dayOfWeek, index) => ({
        date: new Date(Date.UTC(2026, 10, 27 + index, 12)).toISOString(),
        dayOfWeek,
        openingHoursRanges: dayOfWeek > 5 ? [] : REGULAR_RANGES,
    })),
    exceptionDays: [
        { from: '2026-11-26T00:00:00', to: null, times: [] },
        { from: '2026-11-28T00:00:00', to: '2026-11-29T00:00:00', times: [] },
        { from: '2026-12-24T00:00:00', to: null, times: [] },
    ],
};

const getDates = (openingHours: StoreOrPacketeryPoint['openingHours']): string[] =>
    openingHours.openingHoursOfDays.map(({ date }) => date.split('T')[0]);

const getRangesByDate = (openingHours: StoreOrPacketeryPoint['openingHours']) =>
    Object.fromEntries(
        openingHours.openingHoursOfDays.map(({ date, openingHoursRanges }) => [date.split('T')[0], openingHoursRanges]),
    );

describe('getCurrentPickupPlaceOpeningHours', () => {
    it('keeps the status and the days unchanged at the time they were stored', () => {
        const now = new Date('2026-11-27T09:00:00Z');
        const openingHours = getCurrentPickupPlaceOpeningHours(storedOpeningHours, now, TIMEZONE);

        expect(openingHours.status).toBe(storedOpeningHours.status);
        expect(openingHours.dayOfWeek).toBe(storedOpeningHours.dayOfWeek);
        expect(openingHours.openingHoursOfDays).toEqual(storedOpeningHours.openingHoursOfDays);
    });

    it('evaluates the status by the current time on the day of the selection', () => {
        // 19:00 in Prague
        const now = new Date('2026-11-27T18:00:00Z');

        expect(getCurrentPickupPlaceOpeningHours(storedOpeningHours, now, TIMEZONE).status).toBe(
            TypeStoreOpeningStatusEnum.Closed,
        );
    });

    it('starts the week today when the place was stored on another day', () => {
        // Sunday 12:00 in Prague
        const now = new Date('2026-11-29T11:00:00Z');
        const openingHours = getCurrentPickupPlaceOpeningHours(storedOpeningHours, now, TIMEZONE);

        expect(openingHours.status).toBe(TypeStoreOpeningStatusEnum.Closed);
        expect(openingHours.dayOfWeek).toBe(7);
        expect(openingHours.openingHoursOfDays.map(({ dayOfWeek }) => dayOfWeek)).toEqual([7, 1, 2, 3, 4, 5, 6]);
        expect(getDates(openingHours)).toEqual([
            '2026-11-29',
            '2026-11-30',
            '2026-12-01',
            '2026-12-02',
            '2026-12-03',
            '2026-12-04',
            '2026-12-05',
        ]);
    });

    it('leaves out only the exception days that have already passed', () => {
        const now = new Date('2026-11-29T11:00:00Z');

        expect(getCurrentPickupPlaceOpeningHours(storedOpeningHours, now, TIMEZONE).exceptionDays).toEqual([
            { from: '2026-11-28T00:00:00', to: '2026-11-29T00:00:00', times: [] },
            { from: '2026-12-24T00:00:00', to: null, times: [] },
        ]);
    });

    it('adds the closed days the widget leaves out, so today is always the first day', () => {
        const weekdaysOnly = {
            openingHoursOfDays: storedOpeningHours.openingHoursOfDays.filter(({ dayOfWeek }) => dayOfWeek <= 5),
            exceptionDays: [],
        };
        const sundayNoon = new Date('2026-11-29T11:00:00Z');
        const openingHours = getCurrentPickupPlaceOpeningHours(weekdaysOnly, sundayNoon, TIMEZONE);

        expect(openingHours.status).toBe(TypeStoreOpeningStatusEnum.Closed);
        expect(openingHours.openingHoursOfDays).toHaveLength(7);
        expect(openingHours.openingHoursOfDays[0]).toEqual({
            date: '2026-11-29T12:00:00.000Z',
            dayOfWeek: 7,
            openingHoursRanges: [],
        });
    });

    it('keeps unknown opening hours of a place restored from an older order empty', () => {
        const unknownOpeningHours = { openingHoursOfDays: [] };
        const now = new Date('2026-11-29T11:00:00Z');

        expect(getCurrentPickupPlaceOpeningHours(unknownOpeningHours, now, TIMEZONE).openingHoursOfDays).toEqual([]);
    });

    describe('with exception days', () => {
        // Tuesday 10:00 in Prague
        const tuesdayMorning = new Date('2026-12-29T09:00:00Z');

        const shortenedTuesday = { from: '2026-12-29T00:00:00', times: [{ open: '08:00', close: '15:00' }] };
        const closedUntilNewYear = { from: '2026-12-30T00:00:00', to: '2027-01-01T00:00:00', times: [] };

        const openingHoursWithExceptions = {
            ...storedOpeningHours,
            exceptionDays: [shortenedTuesday, closedUntilNewYear],
        };

        it('shows the hours of the exception days today and on the following days, the other days stay regular', () => {
            const openingHours = getCurrentPickupPlaceOpeningHours(
                openingHoursWithExceptions,
                tuesdayMorning,
                TIMEZONE,
            );

            expect(openingHours.status).toBe(TypeStoreOpeningStatusEnum.Open);
            expect(getRangesByDate(openingHours)).toEqual({
                '2026-12-29': [{ openingTime: '08:00', closingTime: '15:00' }],
                '2026-12-30': [],
                '2026-12-31': [],
                '2027-01-01': [],
                '2027-01-02': [],
                '2027-01-03': [],
                '2027-01-04': REGULAR_RANGES,
            });
        });

        it.each([
            ['closes soon before the end of a shortened day', '2026-12-29T13:30:00Z', 'ClosedSoon'],
            ['is closed after the end of a shortened day', '2026-12-29T14:00:00Z', 'Closed'],
            ['is closed for the whole closed day', '2026-12-30T09:00:00Z', 'Closed'],
        ] as const)('%s', (_, now, expectedStatus) => {
            const { status } = getCurrentPickupPlaceOpeningHours(openingHoursWithExceptions, new Date(now), TIMEZONE);

            expect(status).toBe(TypeStoreOpeningStatusEnum[expectedStatus]);
        });

        it('opens a regularly closed day', () => {
            const openSaturday = { from: '2027-01-02T00:00:00', to: null, times: [{ open: '09:00', close: '12:00' }] };
            const openingHours = getCurrentPickupPlaceOpeningHours(
                { ...storedOpeningHours, exceptionDays: [openSaturday] },
                tuesdayMorning,
                TIMEZONE,
            );

            expect(getRangesByDate(openingHours)['2027-01-02']).toEqual([
                { openingTime: '09:00', closingTime: '12:00' },
            ]);
        });

        it('finds the exception day of today in the given timezone', () => {
            // still Tuesday in UTC, but already Wednesday 00:30 in Prague
            const now = new Date('2026-12-29T23:30:00Z');
            const openingHours = getCurrentPickupPlaceOpeningHours(openingHoursWithExceptions, now, TIMEZONE);

            expect(openingHours.openingHoursOfDays[0]).toMatchObject({ dayOfWeek: 3, openingHoursRanges: [] });
        });

        it('returns to the regular hours once the exception days are over', () => {
            const selectedOpeningHours = getCurrentPickupPlaceOpeningHours(
                openingHoursWithExceptions,
                tuesdayMorning,
                TIMEZONE,
            );

            // Monday 10:00 in Prague
            const nextMondayMorning = new Date('2027-01-04T09:00:00Z');
            const openingHours = getCurrentPickupPlaceOpeningHours(selectedOpeningHours, nextMondayMorning, TIMEZONE);

            expect(openingHours.status).toBe(TypeStoreOpeningStatusEnum.Open);
            expect(openingHours.exceptionDays).toEqual([]);
            expect(getRangesByDate(openingHours)).toEqual({
                '2027-01-04': REGULAR_RANGES,
                '2027-01-05': REGULAR_RANGES,
                '2027-01-06': REGULAR_RANGES,
                '2027-01-07': REGULAR_RANGES,
                '2027-01-08': REGULAR_RANGES,
                '2027-01-09': [],
                '2027-01-10': [],
            });
        });

        it('applies an exception day of a later week once its day comes', () => {
            // Friday, the place is closed on 24 December
            const selectedOpeningHours = getCurrentPickupPlaceOpeningHours(
                storedOpeningHours,
                new Date('2026-11-27T09:00:00Z'),
                TIMEZONE,
            );

            // Thursday 10:00 in Prague
            const christmasEveMorning = new Date('2026-12-24T09:00:00Z');
            const openingHours = getCurrentPickupPlaceOpeningHours(selectedOpeningHours, christmasEveMorning, TIMEZONE);

            expect(selectedOpeningHours.status).toBe(TypeStoreOpeningStatusEnum.Open);
            expect(openingHours.status).toBe(TypeStoreOpeningStatusEnum.Closed);
            expect(openingHours.openingHoursOfDays[0].openingHoursRanges).toEqual([]);
        });
    });
});
