import { TypeStoreOpeningStatusEnum } from 'graphql/types';
import { findOpeningChange } from 'utils/openingHours/findOpeningChange';
import { OpeningHoursOfDay, OpeningHoursRange } from 'utils/openingHours/openingHoursOfDay';
import { describe, expect, test } from 'vitest';

const { Open, ClosedSoon, OpenSoon, Closed } = TypeStoreOpeningStatusEnum;
const TIMEZONE = 'Europe/Prague';

const parseRanges = (ranges: string): OpeningHoursRange[] =>
    ranges === ''
        ? []
        : ranges.split(', ').map((range) => {
              const [openingTime, closingTime] = range.split('-');

              return { openingTime, closingTime };
          });

/** A week from Wednesday 2026-12-30, the ranges are written as "08:00-11:00, 13:00-16:00" */
const createWeek = (...rangesOfDays: string[]): OpeningHoursOfDay[] =>
    rangesOfDays.map((ranges, index) => ({
        date: new Date(Date.UTC(2026, 11, 29 + index, 23)).toISOString(),
        dayOfWeek: ((2 + index) % 7) + 1,
        openingHoursRanges: parseRanges(ranges),
    }));

const find = (status: TypeStoreOpeningStatusEnum, time: string, openingHoursOfDays: OpeningHoursOfDay[]) =>
    findOpeningChange({ status, openingHoursOfDays }, new Date(`2026-12-30T${time}+01:00`), TIMEZONE);

const DAY_WITH_BREAK = '08:00-11:00, 13:00-18:00';

describe('findOpeningChange', () => {
    test.each([
        ['until the break', Open, '09:00', '11:00', '13:00'],
        ['until the evening', Open, '14:00', '18:00', null],
        ['before the break', ClosedSoon, '10:00', '11:00', '13:00'],
        ['before the evening', ClosedSoon, '17:30', '18:00', null],
    ])('finds the closing time of an open store %s', (_, status, time, closingTime, reopeningTime) => {
        expect(find(status, time, createWeek(DAY_WITH_BREAK))).toEqual({ type: 'closing', closingTime, reopeningTime });
    });

    test.each([
        ['before the opening', Closed, '06:00', '08:00', 0],
        ['during the break', Closed, '11:30', '13:00', 0],
        ['shortly before the opening', OpenSoon, '12:00', '13:00', 0],
        ['in the evening', Closed, '20:00', '09:00', 1],
    ])('finds the opening time of a closed store %s', (_, status, time, openingTime, daysFromToday) => {
        const week = createWeek(DAY_WITH_BREAK, '09:00-15:00');

        expect(find(status, time, week)).toEqual({
            type: 'opening',
            openingTime,
            openingDay: week[daysFromToday],
            daysFromToday,
        });
    });

    test('skips the closed days', () => {
        const week = createWeek('08:00-11:00', '', '', '', '', '06:00-11:00');

        expect(find(Closed, '12:00', week)).toMatchObject({ openingTime: '06:00', openingDay: week[5] });
    });

    test('finds an opening early after midnight as soon', () => {
        expect(find(OpenSoon, '23:30', createWeek('08:00-11:00', '00:15-08:00'))).toMatchObject({
            openingTime: '00:15',
            daysFromToday: 1,
        });
    });

    test.each([
        ['a week without any opening', createWeek('', '', '', '', '', '', '')],
        ['no days at all', []],
    ])('finds nothing in %s', (_, week) => {
        expect(find(Closed, '12:00', week)).toBeNull();
    });

    test('takes the store as open since the minute of the opening until the minute of the closing', () => {
        const week = createWeek(DAY_WITH_BREAK);

        expect(find(Open, '08:00', week)).toMatchObject({ closingTime: '11:00' });
        expect(find(Closed, '08:00', week)).toBeNull();
        expect(find(ClosedSoon, '10:59:59', week)).toMatchObject({ closingTime: '11:00' });
        expect(find(ClosedSoon, '11:00', week)).toBeNull();
        expect(find(Closed, '11:00', week)).toMatchObject({ openingTime: '13:00' });
    });

    test.each([
        ['is reported as open in the closed hours', Open, '12:00'],
        ['is reported as closed in the open hours', Closed, '09:00'],
        ['is to open soon, but the opening is far', OpenSoon, '06:00'],
        ['is to close soon, but the closing is far', ClosedSoon, '14:00'],
    ])('trusts the status when the store %s', (_, status, time) => {
        expect(find(status, time, createWeek(DAY_WITH_BREAK))).toBeNull();
    });

    test('finds nothing in a response from the previous day', () => {
        const [, ...weekOfYesterday] = createWeek('', DAY_WITH_BREAK);

        expect(find(Open, '09:00', weekOfYesterday)).toBeNull();
    });

    test('names the midnight as the closing time', () => {
        expect(find(Open, '20:00', createWeek('18:00-00:00', ''))).toEqual({
            type: 'closing',
            closingTime: '00:00',
            reopeningTime: null,
        });
    });

    test.each([
        ['open around the clock', '00:00-23:59', '00:00-23:59'],
        ['open over midnight', '20:00-02:00', '20:00-02:00'],
        ['open until midnight and since midnight', '08:00-00:00', '00:00-10:00'],
        ['open in two ranges without a break', '08:00-22:00, 22:00-23:00', ''],
    ])('does not guess the closing time of a store %s', (_, ...rangesOfDays) => {
        expect(find(Open, '21:00', createWeek(...rangesOfDays))).toBeNull();
    });

    test('compares the opening hours with the time in the timezone of the store', () => {
        const openingHours = { status: Open, openingHoursOfDays: createWeek(DAY_WITH_BREAK) };
        const morningInPrague = new Date('2026-12-30T08:30:00Z');

        expect(findOpeningChange(openingHours, morningInPrague, TIMEZONE)).toMatchObject({ closingTime: '11:00' });
        expect(findOpeningChange(openingHours, morningInPrague, 'America/New_York')).toBeNull();
    });
});
