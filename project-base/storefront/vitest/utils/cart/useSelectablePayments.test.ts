import { renderHook } from '@testing-library/react';
import { TypePaymentTypeEnum } from 'graphql/types';
import { useSelectablePayments } from 'utils/cart/useSelectablePayments';
import { beforeEach, describe, expect, test, vi } from 'vitest';

const mocks = vi.hoisted(() => ({ useAuthorization: vi.fn(), useCurrentCart: vi.fn() }));

vi.mock('components/providers/AuthorizationProvider', () => ({ useAuthorization: mocks.useAuthorization }));
vi.mock('utils/cart/useCurrentCart', () => ({ useCurrentCart: mocks.useCurrentCart }));

const basicPayment = { uuid: 'basic', type: TypePaymentTypeEnum.Basic };
const goPayPayment = { uuid: 'gopay', type: TypePaymentTypeEnum.GoPay };
const giftVoucherPayment = { uuid: 'gift-voucher', type: TypePaymentTypeEnum.GiftVoucher };

const mockCart = (payments: { uuid: string; type: TypePaymentTypeEnum }[] | null, isNothingLeftToPay = false) =>
    mocks.useCurrentCart.mockReturnValue({
        cart: { isNothingLeftToPay },
        transport: payments && { uuid: 'transport', payments },
    });

describe('useSelectablePayments', () => {
    beforeEach(() => {
        mocks.useAuthorization.mockReturnValue({ canSeePrices: true });
    });

    test('offers every payment except the gift voucher', () => {
        mockCart([basicPayment, goPayPayment, giftVoucherPayment]);

        const { result } = renderHook(() => useSelectablePayments());

        expect(result.current).toEqual({
            selectablePayments: [basicPayment, goPayPayment],
            giftVoucherPayment,
            hasNoAvailablePayment: false,
        });
    });

    test('has no available payment when a customer who cannot see prices is left with gateway payments', () => {
        mocks.useAuthorization.mockReturnValue({ canSeePrices: false });
        mockCart([goPayPayment, giftVoucherPayment]);

        const { result } = renderHook(() => useSelectablePayments());

        expect(result.current).toMatchObject({ selectablePayments: [], hasNoAvailablePayment: true });
    });

    test('has no available payment when nothing is left to pay and the transport lacks the gift voucher payment', () => {
        mockCart([basicPayment], true);

        const { result } = renderHook(() => useSelectablePayments());

        expect(result.current.hasNoAvailablePayment).toBe(true);
    });

    test.each([
        ['no transport is selected yet', null, false],
        ['gift vouchers cover the whole order', [giftVoucherPayment], true],
    ])('does not report a missing payment when %s', (_, payments, isNothingLeftToPay) => {
        mockCart(payments, isNothingLeftToPay);

        const { result } = renderHook(() => useSelectablePayments());

        expect(result.current.hasNoAvailablePayment).toBe(false);
    });
});
