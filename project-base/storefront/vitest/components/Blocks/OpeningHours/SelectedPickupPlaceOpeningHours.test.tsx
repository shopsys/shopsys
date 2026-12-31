import { act, render } from '@testing-library/react';
import { SelectedPickupPlaceOpeningHours } from 'components/Blocks/OpeningHours/SelectedPickupPlaceOpeningHours';
import { ContactInformationDeliveryPickUpAddress } from 'components/Pages/Order/ContactInformation/FormBlocks/ContactInformationDeliveryPickUpAddress';
import { TransportAndPaymentPickupPlaceDetail } from 'components/Pages/Order/TransportAndPayment/TransportAndPaymentSelect/TransportAndPaymentPickupPlaceDetail';
import { TypeStoreOpeningStatusEnum } from 'graphql/types';
import { StoreOrPacketeryPoint } from 'utils/packetery/types';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

const mockOpeningHours = vi.fn();

vi.mock('components/Blocks/OpeningHours/OpeningHours', () => ({
    OpeningHours: (props: { openingHours: StoreOrPacketeryPoint['openingHours'] }) => {
        mockOpeningHours(props.openingHours);

        return null;
    },
}));

vi.mock('utils/formatting/useDisplayTimezone', () => ({
    useDisplayTimezone: () => 'Europe/Prague',
}));

// open every day 08:00-18:00, a Packeta point selected on Sunday was stored as closed with the day of the week 0
const storedOpeningHours: StoreOrPacketeryPoint['openingHours'] = {
    status: TypeStoreOpeningStatusEnum.Closed,
    dayOfWeek: 0,
    openingHoursOfDays: [7, 1, 2, 3, 4, 5, 6].map((dayOfWeek, index) => ({
        date: `2026-11-${22 + index}T12:00:00.000Z`,
        dayOfWeek,
        openingHoursRanges: [{ openingTime: '08:00', closingTime: '18:00' }],
    })),
};

const packeteryOpeningHours: StoreOrPacketeryPoint['openingHours'] = { ...storedOpeningHours, exceptionDays: [] };

const packeteryPoint: StoreOrPacketeryPoint = {
    __typename: 'Store',
    slug: '',
    identifier: '13789',
    name: 'Packeta point',
    description: null,
    street: 'Street 1',
    city: 'Prague',
    postcode: '10200',
    country: { __typename: 'Country', code: 'CZ', name: 'CZ' },
    latitude: null,
    longitude: null,
    distance: null,
    specialMessage: null,
    phone: null,
    email: null,
    openingHours: packeteryOpeningHours,
};

vi.mock('utils/cart/useCurrentCart', () => ({
    useCurrentCart: () => ({ pickupPlace: packeteryPoint }),
}));

vi.mock('utils/i18n/useTranslationWrapper', () => ({
    default: () => ({ lang: 'en', t: (key: string) => key }),
}));

const getShownOpeningHours = (): StoreOrPacketeryPoint['openingHours'] => mockOpeningHours.mock.lastCall?.[0];

describe('SelectedPickupPlaceOpeningHours', () => {
    beforeEach(() => {
        // Friday 11:00 in Prague
        vi.useFakeTimers();
        vi.setSystemTime(new Date('2026-11-27T10:00:00Z'));
    });

    afterEach(() => {
        vi.useRealTimers();
        mockOpeningHours.mockClear();
    });

    test('shows a stored Packeta point with the opening status and dates of the current time', () => {
        render(<SelectedPickupPlaceOpeningHours openingHours={packeteryOpeningHours} />);

        expect(getShownOpeningHours().status).toBe(TypeStoreOpeningStatusEnum.Open);
        expect(getShownOpeningHours().dayOfWeek).toBe(5);
        expect(getShownOpeningHours().openingHoursOfDays[0].date).toBe('2026-11-27T12:00:00.000Z');
    });

    test('shows a store with the opening hours from the API', () => {
        render(<SelectedPickupPlaceOpeningHours openingHours={storedOpeningHours} />);

        expect(mockOpeningHours).toHaveBeenLastCalledWith(storedOpeningHours);
    });

    test('updates the opening status when the customer returns to the browser tab', () => {
        render(<SelectedPickupPlaceOpeningHours openingHours={packeteryOpeningHours} />);

        // Friday 19:00 in Prague
        vi.setSystemTime(new Date('2026-11-27T18:00:00Z'));
        act(() => {
            document.dispatchEvent(new Event('visibilitychange'));
        });

        expect(getShownOpeningHours().status).toBe(TypeStoreOpeningStatusEnum.Closed);
    });

    test('evaluates another pickup place at the time it was selected', () => {
        const { rerender } = render(<SelectedPickupPlaceOpeningHours openingHours={packeteryOpeningHours} />);

        vi.setSystemTime(new Date('2026-11-27T18:00:00Z'));
        rerender(<SelectedPickupPlaceOpeningHours openingHours={{ ...packeteryOpeningHours }} />);

        expect(getShownOpeningHours().status).toBe(TypeStoreOpeningStatusEnum.Closed);
    });

    test('is used for the pickup place in the contact information', () => {
        render(<ContactInformationDeliveryPickUpAddress />);

        expect(getShownOpeningHours().status).toBe(TypeStoreOpeningStatusEnum.Open);
    });

    test('is used for the pickup place in the transport and payment', () => {
        render(
            <TransportAndPaymentPickupPlaceDetail
                isActive
                openingHoursDisplay="expanded"
                pickupPlace={packeteryPoint}
            />,
        );

        expect(getShownOpeningHours().status).toBe(TypeStoreOpeningStatusEnum.Open);
    });
});
