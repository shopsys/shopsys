import { mapGtmShippingInfo } from 'gtm/mappers/mapGtmShippingInfo';
import { mapPacketeryExtendedPoint } from 'utils/packetery';
import { PacketeryExtendedPoint, StoreOrPacketeryPoint } from 'utils/packetery/types';
import { describe, expect, test } from 'vitest';

const store = {
    name: 'Ostrava',
    street: 'Hlavni 1',
    city: 'Ostrava',
    postcode: '70200',
    country: { __typename: 'Country', name: 'Czech republic', code: 'CZ' },
} as StoreOrPacketeryPoint;

const packeteryPoint = mapPacketeryExtendedPoint({
    id: 13789,
    place: 'Ostrava',
    street: 'Hlavni 1',
    city: 'Ostrava',
    zip: '702 00',
    country: 'cz',
    openingHours: {
        regular: { monday: '', tuesday: '', wednesday: '', thursday: '', friday: '', saturday: '', sunday: '' },
    },
    exceptionDays: [],
} as unknown as PacketeryExtendedPoint);

describe('mapGtmShippingInfo', () => {
    test.each([
        { type: 'store', pickupPlace: store },
        { type: 'Packeta pickup point', pickupPlace: packeteryPoint },
    ])('describes the country of a $type by its code', ({ pickupPlace }) => {
        expect(mapGtmShippingInfo(pickupPlace).transportDetail).toBe('Ostrava, Hlavni 1, Ostrava, CZ, 70200');
    });
});
