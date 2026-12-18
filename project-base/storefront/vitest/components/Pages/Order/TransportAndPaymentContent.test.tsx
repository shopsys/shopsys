import { render, screen } from '@testing-library/react';
import { TransportAndPaymentContent } from 'components/Pages/Order/TransportAndPayment/TransportAndPaymentContent';
import { ReactNode } from 'react';
import { beforeEach, describe, expect, test, vi } from 'vitest';

const { transportsQuery, currentCart } = vi.hoisted(() => ({
    transportsQuery: { transports: [] as { uuid: string; transportTypeCode: string }[] },
    currentCart: {
        cart: { items: [] },
        transport: null as { uuid: string; transportTypeCode: string } | null,
        pickupPlace: null,
        payment: null as { uuid: string } | null,
    },
}));

vi.mock('components/Layout/OrderLayout', () => ({
    OrderLayout: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));

vi.mock('components/Blocks/OrderContentWrapper/OrderContentWrapper', () => ({
    OrderContentWrapper: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));

vi.mock('components/Pages/Order/TransportAndPayment/TransportAndPaymentSelect/TransportAndPaymentSelect', () => ({
    TransportAndPaymentSelect: () => <div data-testid="transport-and-payment-select" />,
}));

vi.mock('components/Pages/Order/TransportAndPayment/transportAndPaymentUtils', () => ({
    useLoadTransportAndPaymentFromLastOrder: () => [false, null],
    useTransportAndPaymentPageNavigation: () => ({
        goToPreviousStepFromTransportAndPaymentPage: vi.fn(),
        goToNextStepFromTransportAndPaymentPage: vi.fn(),
    }),
}));

vi.mock('graphql/requests/transports/queries/TransportsQuery.generated', () => ({
    useTransportsQuery: () => [{ data: transportsQuery, fetching: false }],
}));

vi.mock('graphql/requests/settings/queries/SettingsQuery.generated', () => ({
    useSettingsQuery: () => [{ data: undefined }],
}));

vi.mock('store/usePersistStore', () => ({
    usePersistStore: (selector: (store: { cartUuid: string | null }) => unknown) => selector({ cartUuid: null }),
}));

vi.mock('utils/cart/useCurrentCart', () => ({
    useCurrentCart: () => currentCart,
}));

vi.mock('utils/cart/useChangeTransportInCart', () => ({
    useChangeTransportInCart: () => ({ changeTransportInCart: vi.fn(), isChangingTransportInCart: false }),
}));

vi.mock('utils/cart/useChangePaymentInCart', () => ({
    useChangePaymentInCart: () => ({ changePaymentInCart: vi.fn(), isChangingPaymentInCart: false }),
}));

vi.mock('utils/i18n/useTranslationWrapper', () => ({
    default: () => ({ t: (key: string) => key }),
}));

const getNextStepButton = () => screen.getByText('Contact information').closest('button');

describe('TransportAndPaymentContent', () => {
    beforeEach(() => {
        transportsQuery.transports = [];
        currentCart.transport = null;
        currentCart.payment = null;
    });

    test('explains that no transport is available and keeps the next step disabled', () => {
        render(<TransportAndPaymentContent />);

        expect(screen.getByText('No transport is currently available')).toBeInTheDocument();
        expect(screen.queryByTestId('transport-and-payment-select')).not.toBeInTheDocument();
        expect(getNextStepButton()).toBeDisabled();
    });

    test('keeps the next step disabled when the cart still holds a transport that is no longer available', () => {
        currentCart.transport = { uuid: 'transport-uuid', transportTypeCode: 'common' };
        currentCart.payment = { uuid: 'payment-uuid' };

        render(<TransportAndPaymentContent />);

        expect(screen.getByText('No transport is currently available')).toBeInTheDocument();
        expect(getNextStepButton()).toBeDisabled();
    });

    test('shows the transport selection without the message and enables the next step when a transport is available', () => {
        transportsQuery.transports = [{ uuid: 'transport-uuid', transportTypeCode: 'common' }];
        currentCart.transport = { uuid: 'transport-uuid', transportTypeCode: 'common' };
        currentCart.payment = { uuid: 'payment-uuid' };

        render(<TransportAndPaymentContent />);

        expect(screen.getByTestId('transport-and-payment-select')).toBeInTheDocument();
        expect(screen.queryByText('No transport is currently available')).not.toBeInTheDocument();
        expect(getNextStepButton()).toBeEnabled();
    });
});
