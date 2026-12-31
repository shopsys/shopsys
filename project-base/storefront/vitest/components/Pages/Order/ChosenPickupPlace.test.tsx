import { fireEvent, screen, within } from '@testing-library/react';
import { ContactInformationDeliveryPickUpAddress } from 'components/Pages/Order/ContactInformation/FormBlocks/ContactInformationDeliveryPickUpAddress';
import { TransportListItem } from 'components/Pages/Order/TransportAndPayment/TransportAndPaymentSelect/TransportSelectListItem';
import { TIDs } from 'cypress/tids';
import { TypeTransportWithAvailablePaymentsFragment } from 'graphql/requests/transports/fragments/TransportWithAvailablePaymentsFragment.generated';
import { TypeStoreOpeningStatusEnum } from 'graphql/types';
import type { ReactNode } from 'react';
import { StoreOrPacketeryPoint } from 'utils/packetery/types';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { renderWithTooltipProvider } from 'vitest/helpers/renderWithTooltipProvider';

const testState = vi.hoisted(() => ({
    cart: {} as Record<string, unknown>,
}));

vi.mock('utils/i18n/useTranslationWrapper', () => ({
    default: () => ({ lang: 'en', t: (key: string) => key }),
}));

vi.mock('components/providers/DomainConfigProvider', () => ({
    useDomainConfig: () => ({ defaultLocale: 'en' }),
}));

vi.mock('utils/formatting/useDisplayTimezone', () => ({
    useDisplayTimezone: () => 'Europe/Prague',
}));

vi.mock('utils/formatting/useFormatPrice', () => ({
    useFormatPrice: () => (price: string) => `€${price}`,
}));

vi.mock('next/router', () => ({ useRouter: () => ({}) }));

vi.mock('utils/cart/useCurrentCart', () => ({ useCurrentCart: () => testState.cart }));

vi.mock('components/Basic/Animations/AnimateCollapseDiv', () => ({
    AnimateCollapseDiv: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));

const pickupPlace: StoreOrPacketeryPoint = {
    __typename: 'Store',
    identifier: 'ostrava',
    slug: '/ostrava',
    name: 'Ostrava',
    street: 'Koksární 10',
    postcode: '70200',
    city: 'Ostrava',
    distance: null,
    description: null,
    email: null,
    phone: null,
    specialMessage: null,
    latitude: null,
    longitude: null,
    country: { __typename: 'Country', name: 'Czechia', code: 'CZ' },
    openingHours: {
        status: TypeStoreOpeningStatusEnum.Open,
        dayOfWeek: 3,
        openingHoursOfDays: [
            {
                date: '2026-12-29T23:00:00Z',
                dayOfWeek: 3,
                openingHoursRanges: [{ openingTime: '08:00', closingTime: '18:00' }],
            },
        ],
    },
};

const transport = {
    uuid: 'personal-pickup',
    name: 'Personal pickup',
    description: 'Description of the transport',
    expectedDeliveryDate: null,
    mainImage: null,
    price: { priceWithVat: '10' },
    productsBlockingSelectionInCart: [],
    transportTypeCode: 'personal_pickup',
} as unknown as TypeTransportWithAvailablePaymentsFragment;

const changeTransport = vi.fn();
const openPickupPlacePopup = vi.fn();

const renderTransport = (props: { isActive?: boolean; pickupPlace?: StoreOrPacketeryPoint | null } = {}) =>
    renderWithTooltipProvider(
        <TransportListItem
            isActive
            changeTransport={changeTransport}
            openPickupPlacePopup={openPickupPlacePopup}
            pickupPlace={pickupPlace}
            transport={transport}
            {...props}
        />,
    );

const getWeeks = () => screen.queryAllByRole('list', { name: 'Opening hours' });

describe('chosen pickup place in the transport step', () => {
    beforeEach(() => {
        changeTransport.mockClear();
        openPickupPlacePopup.mockClear();
    });

    test('shows the store with its address instead of the description of the transport', () => {
        renderTransport();

        expect(screen.getByText('Personal pickup: Ostrava')).toBeInTheDocument();
        expect(screen.getByText('Koksární 10, 70200 Ostrava')).toBeInTheDocument();
        expect(screen.getByText('The pickup date cannot be determined')).toBeInTheDocument();
        expect(screen.getByText('€10')).toBeInTheDocument();
        expect(screen.queryByText('Description of the transport')).not.toBeInTheDocument();
    });

    test('keeps the description of a transport without a chosen store', () => {
        renderTransport({ isActive: false });

        expect(screen.getByText('Description of the transport')).toBeInTheDocument();
        expect(screen.queryByText(/Ostrava/)).not.toBeInTheDocument();
        expect(getWeeks()).toHaveLength(0);
    });

    test('opens the week on mobile by its first line without changing the transport', () => {
        renderTransport();
        const toggleButton = screen.getByRole('button', { name: /^Opening hours/ });
        // the one for desktop is always there
        expect(getWeeks()).toHaveLength(1);

        fireEvent.click(toggleButton);

        expect(toggleButton).toHaveAttribute('aria-expanded', 'true');
        expect(getWeeks()).toHaveLength(2);

        fireEvent.click(toggleButton);

        expect(getWeeks()).toHaveLength(1);
        expect(changeTransport).not.toHaveBeenCalled();
    });

    test('opens the selection of the pickup place without changing the transport', () => {
        renderTransport();

        fireEvent.click(screen.getByRole('button', { name: 'Change pickup place' }));

        expect(openPickupPlacePopup).toHaveBeenCalledTimes(1);
        expect(changeTransport).not.toHaveBeenCalled();
    });

    test('has no opening hours of a pickup place that does not provide them', () => {
        renderTransport({
            pickupPlace: { ...pickupPlace, openingHours: { ...pickupPlace.openingHours, openingHoursOfDays: [] } },
        });

        expect(screen.queryByText('Opening hours')).not.toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Change pickup place' })).toBeInTheDocument();
    });
});

describe('chosen pickup place in the contact information step', () => {
    test('shows the same store without the price and the change of the pickup place', () => {
        testState.cart = { transport, pickupPlace };
        const { container } = renderWithTooltipProvider(<ContactInformationDeliveryPickUpAddress />);
        const openingHours = container.querySelector<HTMLElement>(
            `[data-tid="${TIDs.opening_hours_in_contact_information}"]`,
        )!;

        expect(screen.getByText('Personal pickup: Ostrava')).toBeInTheDocument();
        expect(within(openingHours).getByRole('list', { name: 'Opening hours' })).toBeInTheDocument();
        expect(screen.queryByText('€10')).not.toBeInTheDocument();
        expect(screen.queryByRole('button', { name: 'Change pickup place' })).not.toBeInTheDocument();
    });

    test('shows nothing without a pickup place', () => {
        testState.cart = { transport, pickupPlace: null };
        const { container } = renderWithTooltipProvider(<ContactInformationDeliveryPickUpAddress />);

        expect(container).toBeEmptyDOMElement();
    });
});
