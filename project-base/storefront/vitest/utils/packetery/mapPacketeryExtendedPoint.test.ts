import { TypeStoreOpeningStatusEnum } from 'graphql/types';
import { mapPacketeryExtendedPoint } from 'utils/packetery';
import { PacketeryExceptionDay, PacketeryExtendedPoint } from 'utils/packetery/types';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

// Thursday, so today is the "thursday" of the regular opening hours
const THURSDAY_MORNING = new Date(2026, 11, 24, 10, 0);
const THURSDAY_EVENING = new Date(2026, 11, 24, 19, 0);

const REGULAR_OPENING_HOURS = {
    monday: '08:00–18:00',
    tuesday: '08:00–18:00',
    wednesday: '08:00–18:00',
    thursday: '08:00–18:00',
    friday: '08:00–18:00',
    saturday: '09:00–12:00',
    sunday: '09:00–12:00',
};

const getPacketeryPoint = (exceptionDays: PacketeryExceptionDay[] = []) =>
    ({
        id: 1,
        place: 'Pickup point',
        city: 'Praha',
        street: 'Main 1',
        zip: '110 00',
        country: 'cz',
        directions: '',
        openingHours: { regular: REGULAR_OPENING_HOURS },
        exceptionDays,
    }) as unknown as PacketeryExtendedPoint;

describe('mapPacketeryExtendedPoint opening hours', () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('is open during the regular hours of today and closed after them', () => {
        vi.setSystemTime(THURSDAY_MORNING);
        expect(mapPacketeryExtendedPoint(getPacketeryPoint()).openingHours.status).toBe(
            TypeStoreOpeningStatusEnum.Open,
        );

        vi.setSystemTime(THURSDAY_EVENING);
        expect(mapPacketeryExtendedPoint(getPacketeryPoint()).openingHours.status).toBe(
            TypeStoreOpeningStatusEnum.Closed,
        );
    });

    it('lets a holiday replace the regular hours of today', () => {
        vi.setSystemTime(THURSDAY_MORNING);
        const holiday = { from: '2026-12-24', to: '2026-12-26', times: [] };

        const { openingHours } = mapPacketeryExtendedPoint(getPacketeryPoint([holiday]));

        expect(openingHours.openingHoursOfDays[0].openingHoursRanges).toEqual([]);
        expect(openingHours.status).toBe(TypeStoreOpeningStatusEnum.Closed);
        expect(openingHours.exceptionDays).toEqual([holiday]);
    });

    it('uses the changed hours of an exception day', () => {
        vi.setSystemTime(THURSDAY_MORNING);
        const shortDay = { from: '2026-12-24', to: null, times: [{ open: '09:00', close: '11:00' }] };

        const { openingHours } = mapPacketeryExtendedPoint(getPacketeryPoint([shortDay]));

        expect(openingHours.openingHoursOfDays[0].openingHoursRanges).toEqual([
            { openingTime: '09:00', closingTime: '11:00' },
        ]);
        expect(openingHours.openingHoursOfDays[1].openingHoursRanges).toEqual([
            { openingTime: '08:00', closingTime: '18:00' },
        ]);
        expect(openingHours.status).toBe(TypeStoreOpeningStatusEnum.Open);
    });

    it('finds the exception of today shortly after a local midnight east of UTC', () => {
        const originalTimeZone = process.env.TZ;
        process.env.TZ = 'Europe/Prague';
        // 00:30 on Friday in Prague is still Thursday in UTC
        vi.setSystemTime(new Date('2026-12-24T23:30:00Z'));
        const holiday = { from: '2026-12-25', to: null, times: [] };

        const { openingHours } = mapPacketeryExtendedPoint(getPacketeryPoint([holiday]));

        process.env.TZ = originalTimeZone;
        expect(openingHours.openingHoursOfDays[0].dayOfWeek).toBe(5);
        expect(openingHours.openingHoursOfDays[0].openingHoursRanges).toEqual([]);
    });
});
