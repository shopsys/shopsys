import { renderHook } from '@testing-library/react';
import { FlowTypesEnum } from 'components/Pages/OrderConfirmation/OrderConfirmationStepperFlows';
import {
    getIsWaitingForPaymentStatusUpdate,
    getOrderConfirmationPaymentView,
    useOrderConfirmationOrder,
} from 'components/Pages/OrderConfirmation/orderConfirmationPageUtils';
import { TypeOrderConfirmationPageContentStatusEnum, TypeOrderItemTypeEnum, TypePaymentTypeEnum } from 'graphql/types';
import { describe, expect, test, vi } from 'vitest';

const { orderQueryMock, paymentStatusMock } = vi.hoisted(() => ({
    orderQueryMock: vi.fn(),
    paymentStatusMock: vi.fn(),
}));

vi.mock('graphql/requests/orders/queries/OrderDetailByHashQuery.generated', () => ({
    useOrderDetailByHashQuery: orderQueryMock,
}));

vi.mock('components/Pages/Order/PaymentConfirmation/paymentConfirmationUtils', () => ({
    useUpdatePaymentStatus: paymentStatusMock,
}));

describe('useOrderConfirmationOrder', () => {
    test('uses current payment instructions after switching from failed GoPay to bank transfer', () => {
        const failedPayment = {
            confirmationPageContent: {
                status: TypeOrderConfirmationPageContentStatusEnum.Failed,
                content: 'GoPay payment failed',
            },
            isAwaitingPayment: true,
            isPaid: false,
            hasPaymentInProcess: false,
        };
        const goPayOrder = {
            ...failedPayment,
            uuid: 'order-uuid',
            items: [{ type: TypeOrderItemTypeEnum.Payment, payment: { type: TypePaymentTypeEnum.GoPay } }],
            hasExternalPayment: true,
        };
        const bankTransferOrder = {
            ...goPayOrder,
            items: [{ type: TypeOrderItemTypeEnum.Payment, payment: { type: TypePaymentTypeEnum.BankTransfer } }],
            hasExternalPayment: false,
            isAwaitingPayment: false,
            confirmationPageContent: {
                status: TypeOrderConfirmationPageContentStatusEnum.Successful,
                content: 'Bank account details and QR code',
            },
        };
        const context = {
            type: 'ready' as const,
            orderUrlHash: 'order-hash',
            shouldUpdatePaymentStatus: true,
            paymentStatusUpdateTrigger: 'return-hash',
        };
        orderQueryMock.mockReturnValue([{ data: { order: goPayOrder }, fetching: false }]);
        paymentStatusMock.mockReturnValue({ data: { UpdatePaymentStatus: failedPayment } });
        const { result, rerender } = renderHook(() => useOrderConfirmationOrder(context, 'order-hash', ''));
        expect(result.current.order?.confirmationPageContent).toEqual(failedPayment.confirmationPageContent);

        orderQueryMock.mockReturnValue([{ data: { order: bankTransferOrder }, fetching: false }]);
        rerender();

        expect(result.current.order).toEqual(bankTransferOrder);
        expect(result.current.isWaitingForPaymentStatusUpdate).toBe(false);
        expect(result.current.hasPaymentStatusUpdateError).toBe(false);
        expect(getOrderConfirmationPaymentView(result.current.order!, context)).toMatchObject({
            isPaymentFailed: false,
            isPaymentSuccessful: true,
            shouldShowPaymentGateway: false,
        });
    });
});

describe('getIsWaitingForPaymentStatusUpdate', () => {
    test('waits while requested payment status update has neither data nor error', () => {
        expect(getIsWaitingForPaymentStatusUpdate(true, false, false)).toBe(true);
    });

    test('stops waiting after payment status update resolves with data or error', () => {
        expect(getIsWaitingForPaymentStatusUpdate(true, false, true)).toBe(false);
        expect(getIsWaitingForPaymentStatusUpdate(true, true, false)).toBe(false);
        expect(getIsWaitingForPaymentStatusUpdate(false, false, false)).toBe(false);
    });
});

describe('getOrderConfirmationPaymentView stepper flow', () => {
    type PaymentViewOrder = Parameters<typeof getOrderConfirmationPaymentView>[0];

    const orderPageContext = {
        type: 'ready' as const,
        orderUrlHash: 'order-hash',
        shouldUpdatePaymentStatus: false,
        paymentStatusUpdateTrigger: null,
    };
    const paymentReturnContext = {
        ...orderPageContext,
        shouldUpdatePaymentStatus: true,
        paymentStatusUpdateTrigger: 'return-hash',
    };

    const createOrder = (
        paymentType: TypePaymentTypeEnum,
        orderState: Partial<PaymentViewOrder> = {},
        confirmationPageContentStatus = TypeOrderConfirmationPageContentStatusEnum.Successful,
    ) =>
        ({
            items: [{ type: TypeOrderItemTypeEnum.Payment, payment: { type: paymentType } }],
            confirmationPageContent: { status: confirmationPageContentStatus, content: '' },
            hasExternalPayment: paymentType === TypePaymentTypeEnum.GoPay,
            hasPaymentInProcess: false,
            isAwaitingPayment: false,
            isPaid: false,
            ...orderState,
        }) as unknown as PaymentViewOrder;

    test('shows no payment step for an unpaid basic payment', () => {
        const order = createOrder(TypePaymentTypeEnum.Basic);

        expect(getOrderConfirmationPaymentView(order, orderPageContext).stepperFlow).toBe(
            FlowTypesEnum.WithoutPaymentStep,
        );
    });

    test('shows successful payment for a basic payment already marked as paid', () => {
        const order = createOrder(TypePaymentTypeEnum.Basic, { isPaid: true });

        expect(getOrderConfirmationPaymentView(order, orderPageContext).stepperFlow).toBe(FlowTypesEnum.PaymentSuccess);
    });

    test('keeps awaiting payment for an unpaid bank transfer', () => {
        const order = createOrder(TypePaymentTypeEnum.BankTransfer);

        expect(getOrderConfirmationPaymentView(order, orderPageContext).stepperFlow).toBe(
            FlowTypesEnum.PaymentAwaiting,
        );
    });

    test('shows successful payment for an order paid by a gift voucher', () => {
        const order = createOrder(TypePaymentTypeEnum.GiftVoucher, { isPaid: true });

        expect(getOrderConfirmationPaymentView(order, orderPageContext).stepperFlow).toBe(FlowTypesEnum.PaymentSuccess);
    });

    test('keeps awaiting payment while redirecting to the GoPay gateway', () => {
        const order = createOrder(
            TypePaymentTypeEnum.GoPay,
            { isAwaitingPayment: true },
            TypeOrderConfirmationPageContentStatusEnum.Failed,
        );

        expect(getOrderConfirmationPaymentView(order, orderPageContext).stepperFlow).toBe(
            FlowTypesEnum.PaymentAwaiting,
        );
    });

    test('keeps GoPay success, in process and failed flows after returning from the gateway', () => {
        const paidOrder = createOrder(TypePaymentTypeEnum.GoPay, { isPaid: true });
        const inProcessOrder = createOrder(
            TypePaymentTypeEnum.GoPay,
            { hasPaymentInProcess: true },
            TypeOrderConfirmationPageContentStatusEnum.InProcess,
        );
        const failedOrder = createOrder(
            TypePaymentTypeEnum.GoPay,
            { isAwaitingPayment: true },
            TypeOrderConfirmationPageContentStatusEnum.Failed,
        );

        expect(getOrderConfirmationPaymentView(paidOrder, paymentReturnContext).stepperFlow).toBe(
            FlowTypesEnum.PaymentSuccess,
        );
        expect(getOrderConfirmationPaymentView(inProcessOrder, paymentReturnContext).stepperFlow).toBe(
            FlowTypesEnum.PaymentInProcess,
        );
        expect(getOrderConfirmationPaymentView(failedOrder, paymentReturnContext).stepperFlow).toBe(
            FlowTypesEnum.PaymentFailed,
        );
    });
});
