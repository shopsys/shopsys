import { TypeStoreOpeningStatusEnum } from 'graphql/types';
import { createIntlDateTimeFormatter } from 'utils/formaters/createIntlDateTimeFormatter';
import { getPacketeryPointOpenNow, mapPacketeryExtendedPoint } from 'utils/packetery';
import { PacketeryExceptionDay, PacketeryExtendedPoint, PacketeryRegularOpeningHours } from 'utils/packetery/types';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const TIMEZONE = 'Europe/Prague';

// Thursday, so today is the "thursday" of the regular opening hours
const THURSDAY_MORNING = new Date(2026, 11, 24, 10, 0);
const THURSDAY_EVENING = new Date(2026, 11, 24, 19, 0);
const FRIDAY_MORNING = new Date(2026, 11, 25, 10, 0);
const NEXT_MONDAY_MORNING = new Date(2026, 11, 28, 10, 0);
const NEXT_THURSDAY_MORNING = new Date(2026, 11, 31, 10, 0);

const REGULAR_OPENING_HOURS: PacketeryRegularOpeningHours = {
    monday: '08:00–18:00',
    tuesday: '08:00–18:00',
    wednesday: '08:00–18:00',
    thursday: '08:00–18:00',
    friday: '08:00–18:00',
    saturday: '09:00–12:00',
    sunday: '09:00–12:00',
};

const getPacketeryPoint = (exceptionDays: PacketeryExceptionDay[] = []): PacketeryExtendedPoint => ({
    id: 1,
    name: 'Praha, Main 1',
    country: 'cz',
    currency: 'CZK',
    place: 'Pickup point',
    special: '',
    street: 'Main 1',
    city: 'Praha',
    zip: '110 00',
    gps: { lat: 50.08, lon: 14.42 },
    packetConsignment: false,
    claimAssistant: false,
    maxWeight: 10,
    error: null,
    warning: null,
    recommended: null,
    isNew: false,
    creditCardPayment: null,
    saturdayOpenTo: 12,
    sundayOpenTo: 12,
    businessDaysOpenUpTo: 18,
    businessDaysOpenLunchtime: true,
    directions: '',
    directionsCar: '',
    directionsPublic: '',
    holidayStart: null,
    holidayEnd: null,
    wheelchairAccessible: false,
    url: '',
    photo: { thumbnail: '', normal: '' },
    openingHours: { compactShort: '', compactLong: '', tableLong: '', regular: REGULAR_OPENING_HOURS },
    exceptionDays,
    pickupPointType: 'internal',
    routingCode: '',
    carrierId: '',
    carrierPickupPointId: '',
});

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

describe('getPacketeryPointOpenNow', () => {
    beforeEach(() => {
        vi.useFakeTimers();
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('closes a point chosen while it was open once its closing time has passed', () => {
        vi.setSystemTime(THURSDAY_MORNING);
        const chosenPacketeryPoint = mapPacketeryExtendedPoint(getPacketeryPoint());

        vi.setSystemTime(THURSDAY_EVENING);
        const { openingHours } = getPacketeryPointOpenNow(chosenPacketeryPoint);

        expect(chosenPacketeryPoint.openingHours.status).toBe(TypeStoreOpeningStatusEnum.Open);
        expect(openingHours.status).toBe(TypeStoreOpeningStatusEnum.Closed);
    });

    it('starts the days with the current day on a later day', () => {
        vi.setSystemTime(THURSDAY_EVENING);
        const chosenPacketeryPoint = mapPacketeryExtendedPoint(getPacketeryPoint());

        vi.setSystemTime(FRIDAY_MORNING);
        const { openingHours } = getPacketeryPointOpenNow(chosenPacketeryPoint);

        expect(openingHours.openingHoursOfDays.map(({ dayOfWeek }) => dayOfWeek)).toEqual([5, 6, 7, 1, 2, 3, 4]);
        expect(openingHours.status).toBe(TypeStoreOpeningStatusEnum.Open);
    });

    it('drops a holiday that is over and shows the regular hours again', () => {
        vi.setSystemTime(THURSDAY_MORNING);
        const holiday = { from: '2026-12-24', to: '2026-12-26', times: [] };
        const chosenPacketeryPoint = mapPacketeryExtendedPoint(getPacketeryPoint([holiday]));

        vi.setSystemTime(NEXT_MONDAY_MORNING);
        const { openingHours } = getPacketeryPointOpenNow(chosenPacketeryPoint);

        expect(chosenPacketeryPoint.openingHours.status).toBe(TypeStoreOpeningStatusEnum.Closed);
        expect(openingHours.exceptionDays).toEqual([]);
        expect(openingHours.openingHoursOfDays.find(({ dayOfWeek }) => dayOfWeek === 4)?.openingHoursRanges).toEqual([
            { openingTime: '08:00', closingTime: '18:00' },
        ]);
        expect(openingHours.status).toBe(TypeStoreOpeningStatusEnum.Open);
    });

    it('applies an exception of a later week once its day comes', () => {
        vi.setSystemTime(THURSDAY_MORNING);
        const closedDay = { from: '2026-12-31', to: null, times: [] };
        const chosenPacketeryPoint = mapPacketeryExtendedPoint(getPacketeryPoint([closedDay]));

        vi.setSystemTime(NEXT_THURSDAY_MORNING);
        const { openingHours } = getPacketeryPointOpenNow(chosenPacketeryPoint);

        expect(chosenPacketeryPoint.openingHours.status).toBe(TypeStoreOpeningStatusEnum.Open);
        expect(openingHours.openingHoursOfDays[0].openingHoursRanges).toEqual([]);
        expect(openingHours.status).toBe(TypeStoreOpeningStatusEnum.Closed);
    });

    it('shows a point saved without its regular hours as it was saved', () => {
        vi.setSystemTime(THURSDAY_MORNING);
        const { regularOpeningHours: _, ...openingHoursWithoutRegularHours } = mapPacketeryExtendedPoint(
            getPacketeryPoint(),
        ).openingHours;
        const savedPacketeryPoint = {
            ...mapPacketeryExtendedPoint(getPacketeryPoint()),
            openingHours: openingHoursWithoutRegularHours,
        };

        vi.setSystemTime(THURSDAY_EVENING);

        expect(getPacketeryPointOpenNow(savedPacketeryPoint)).toBe(savedPacketeryPoint);
    });
});

describe('mapPacketeryExtendedPoint', () => {
    beforeEach(() => {
        // Friday in winter time
        vi.useFakeTimers();
        vi.setSystemTime(new Date('2026-11-27T10:00:00Z'));
    });

    afterEach(() => {
        vi.useRealTimers();
    });

    it('dates the opening hours of days to the following week starting today', () => {
        const packeteryPoint = mapPacketeryExtendedPoint({
            id: 13789,
            zip: '102 00',
            country: 'cz',
            openingHours: {
                regular: {
                    monday: '08:00–18:00',
                    tuesday: '08:00–18:00',
                    wednesday: '08:00–18:00',
                    thursday: '08:00–18:00',
                    friday: '08:00–18:00',
                    saturday: '08:00–12:00',
                    sunday: '',
                },
            },
            exceptionDays: [],
        } as unknown as PacketeryExtendedPoint);

        const dateFormatter = createIntlDateTimeFormatter(
            { year: 'numeric', month: '2-digit', day: '2-digit' },
            TIMEZONE,
            'en-CA',
        );

        expect(
            packeteryPoint.openingHours.openingHoursOfDays.map(({ date }) => dateFormatter.format(new Date(date))),
        ).toEqual(['2026-11-27', '2026-11-28', '2026-11-29', '2026-11-30', '2026-12-01', '2026-12-02', '2026-12-03']);
    });
});
