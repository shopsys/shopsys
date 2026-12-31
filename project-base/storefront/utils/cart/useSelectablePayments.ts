import { useAuthorization } from 'components/providers/AuthorizationProvider';
import { TypePaymentTypeEnum } from 'graphql/types';
import { useMemo } from 'react';
import { useCurrentCart } from 'utils/cart/useCurrentCart';
import { getIsPaymentWithPaymentGate } from 'utils/mappers/payment';

export const useSelectablePayments = () => {
    const { canSeePrices } = useAuthorization();
    const { cart, transport } = useCurrentCart();

    // the gift voucher payment is never selected by the customer, it is preselected automatically once there is nothing left to pay
    // customers who cannot see prices cannot authorize an online payment, so gateway payments are not offered to them
    const selectablePayments = useMemo(
        () =>
            transport?.payments.filter(
                (paymentItem) =>
                    paymentItem.type !== TypePaymentTypeEnum.GiftVoucher &&
                    (canSeePrices || !getIsPaymentWithPaymentGate(paymentItem.type)),
            ) ?? [],
        [transport, canSeePrices],
    );
    const giftVoucherPayment = transport?.payments.find(
        (paymentItem) => paymentItem.type === TypePaymentTypeEnum.GiftVoucher,
    );
    const isPaymentAvailable = cart?.isNothingLeftToPay ? !!giftVoucherPayment : selectablePayments.length > 0;
    const hasNoAvailablePayment = !!transport && !isPaymentAvailable;

    return { selectablePayments, giftVoucherPayment, hasNoAvailablePayment };
};
