import { TypeStoreOpeningStatusEnum } from 'graphql/types';
import { getCurrentPickupPlaceOpeningHours } from 'utils/packetery/getCurrentPickupPlaceOpeningHours';
import { StoreOrPacketeryPoint } from 'utils/packetery/types';
import { describe, expect, it } from 'vitest';

const TIMEZONE = 'Europe/Prague';

// open on weekdays 08:00-18:00, stored on Friday 2026-11-27 at 10:00
const storedOpeningHours: StoreOrPacketeryPoint['openingHours'] = {
    status: TypeStoreOpeningStatusEnum.Open,
    dayOfWeek: 5,
    openingHoursOfDays: [5, 6, 7, 1, 2, 3, 4].map((dayOfWeek, index) => ({
        date: new Date(Date.UTC(2026, 10, 27 + index, 12)).toISOString(),
        dayOfWeek,
        openingHoursRanges: dayOfWeek > 5 ? [] : [{ openingTime: '08:00', closingTime: '18:00' }],
    })),
    exceptionDays: [
        { from: '2026-11-28T00:00:00', to: null, times: [{ open: '09:00', close: '12:00' }] },
        { from: '2026-11-28T00:00:00', to: '2026-11-29T00:00:00', times: [] },
        { from: '2026-12-24T00:00:00', to: null, times: [] },
    ],
};

const getDates = (openingHours: StoreOrPacketeryPoint['openingHours']): string[] =>
    openingHours.openingHoursOfDays.map(({ date }) => date.split('T')[0]);

describe('getCurrentPickupPlaceOpeningHours', () => {
    it('keeps the opening hours unchanged at the time they were stored', () => {
        const now = new Date('2026-11-27T09:00:00Z');

        expect(getCurrentPickupPlaceOpeningHours(storedOpeningHours, now, TIMEZONE)).toEqual(storedOpeningHours);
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
});
