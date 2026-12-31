import { render, screen } from '@testing-library/react';
import { TransportAndPaymentSelect } from 'components/Pages/Order/TransportAndPayment/TransportAndPaymentSelect/TransportAndPaymentSelect';
import { TypePaymentTypeEnum, TypeTransportTypeEnum } from 'graphql/types';
import { describe, expect, test, vi } from 'vitest';

const { transport, mockCart } = vi.hoisted(() => ({
    transport: { uuid: 'transport', payments: [] as any[], productsBlockingSelectionInCart: [] } as any,
    mockCart: { payment: null as any },
}));

vi.mock('components/Pages/Order/TransportAndPayment/PacketeryContainer', () => ({ PacketeryContainer: () => null }));
vi.mock('components/Pages/Order/TransportAndPayment/TransportAndPaymentSelect/TransportSelectListItem', () => ({
    TransportListItem: () => null,
}));
vi.mock('components/Pages/Order/TransportAndPayment/transportAndPaymentUtils', () => ({
    getShouldDisplayTransportGroups: () => false,
    getTransportGroupChoices: () => [],
    getTransportsWithoutGroup: () => [],
    usePaymentChangeInSelect: () => ({}),
    useTransportChangeInSelect: () => ({}),
}));
vi.mock('components/providers/AuthorizationProvider', () => ({ useAuthorization: () => ({ canSeePrices: true }) }));
vi.mock('utils/cart/useCurrentCart', () => ({
    useCurrentCart: () => ({
        cart: { isNothingLeftToPay: true },
        transport,
        pickupPlace: null,
        payment: mockCart.payment,
    }),
}));
vi.mock('utils/i18n/useTranslationWrapper', () => ({ default: () => ({ t: (key: string) => key }) }));

const renderFullyPaidCart = (paymentType: TypePaymentTypeEnum, selectedPaymentType?: TypePaymentTypeEnum) => {
    mockCart.payment = selectedPaymentType ? { uuid: 'selected-payment', type: selectedPaymentType } : null;
    transport.transportTypeCode = TypeTransportTypeEnum.Common;
    transport.payments = [{ uuid: 'payment', type: paymentType }];

    render(
        <TransportAndPaymentSelect
            isNothingLeftToPay
            cartContainsGiftVoucherProducts={false}
            changePaymentInCart={vi.fn()}
            changeTransportInCart={vi.fn()}
            emailTransportDescription={null}
            giftVouchersExceedPayableAmount={false}
            hasElectronicGiftVouchers={false}
            isChangingTransportInCart={false}
            isEmailTransportPreselected={false}
            isSingularElectronicGiftVoucher={false}
            isTransportSelectionLoading={false}
            lastOrderPickupPlace={null}
            transports={[transport]}
        />,
    );
};

describe('TransportAndPaymentSelect with a cart fully paid by gift vouchers', () => {
    test('explains that no payment is available when the transport lacks the gift voucher payment', () => {
        renderFullyPaidCart(TypePaymentTypeEnum.Basic);

        expect(screen.getByText('No suitable payment method is available')).toBeInTheDocument();
    });

    test('does not claim the order is paid by a gift voucher payment the transport no longer offers', () => {
        renderFullyPaidCart(TypePaymentTypeEnum.Basic, TypePaymentTypeEnum.GiftVoucher);

        expect(screen.getByText('No suitable payment method is available')).toBeInTheDocument();
        expect(screen.queryByText('The order will be paid by the gift voucher')).not.toBeInTheDocument();
    });

    test('shows no payment warning when the transport offers the gift voucher payment', () => {
        renderFullyPaidCart(TypePaymentTypeEnum.GiftVoucher);

        expect(screen.queryByText('No suitable payment method is available')).not.toBeInTheDocument();
    });
});
