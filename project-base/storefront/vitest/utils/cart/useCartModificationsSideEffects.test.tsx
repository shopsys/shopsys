import { act, renderHook } from '@testing-library/react';
import { StrictMode } from 'react';
import { useSessionStore } from 'store/useSessionStore';
import { useCartModificationsSideEffects } from 'utils/cart/useCartModificationsSideEffects';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import { getCartModifications } from 'vitest/helpers/cartModificationsFixture';

const { changePaymentInCartMock, showMessageEventMock } = vi.hoisted(() => ({
    changePaymentInCartMock: vi.fn(),
    showMessageEventMock: vi.fn(),
}));

vi.mock('utils/cart/useChangePaymentInCart', () => ({
    useChangePaymentInCart: () => ({ changePaymentInCart: changePaymentInCartMock }),
}));
vi.mock('gtm/handlers/onGtmShowMessageEventHandler', () => ({ onGtmShowMessageEventHandler: showMessageEventMock }));
vi.mock('utils/i18n/useTranslationWrapper', () => ({ default: () => ({ t: (key: string) => key }) }));

const unavailableTransport = getCartModifications({ transportModifications: { transportUnavailable: true } });
const priceChange = getCartModifications({ transportModifications: { transportPriceChanged: true } });

const receive = (modifications = priceChange, hasPayment = false) =>
    act(() => useSessionStore.getState().receiveCartModifications({ cartUuid: 'cart-1', modifications, hasPayment }));

const receiveRemovedTransportWithPayment = (cartUuid: string | null) =>
    act(() =>
        useSessionStore
            .getState()
            .receiveCartModifications({ cartUuid, modifications: unavailableTransport, hasPayment: true }),
    );

describe('useCartModificationsSideEffects', () => {
    beforeEach(() => {
        changePaymentInCartMock.mockClear();
        showMessageEventMock.mockClear();
        useSessionStore.setState({
            cartModificationsBatches: [],
            unhandledCartModificationsBatches: [],
            isOrderRejectedByCartModifications: false,
        });
    });

    test('reports each batch once, including a batch received before the deferred hook mounted', () => {
        receive();
        renderHook(useCartModificationsSideEffects, { wrapper: StrictMode });
        receive();

        expect(showMessageEventMock).toHaveBeenCalledTimes(2);
        expect(showMessageEventMock).toHaveBeenCalledWith(
            'information',
            'The price of the transport you selected has changed.',
            'flash message',
            'cart',
        );
    });

    test('does not report a batch again when the customer dismisses the modifications', () => {
        renderHook(useCartModificationsSideEffects);
        receive();

        act(() => useSessionStore.getState().dismissCartModifications());

        expect(showMessageEventMock).toHaveBeenCalledOnce();
    });

    test('removes the payment of the reported cart once when the API removed its transport and kept its payment', () => {
        renderHook(useCartModificationsSideEffects);

        receive(unavailableTransport, true);
        receive(unavailableTransport, false);

        expect(changePaymentInCartMock).toHaveBeenCalledOnce();
        expect(changePaymentInCartMock).toHaveBeenCalledWith(null, null, 'cart-1');
    });

    test.each([
        ['an anonymous', 'cart-1'],
        ['a logged-in customer', null],
    ])('removes the payment of %s cart once for a batch received before the deferred hook mounted', (_, cartUuid) => {
        receiveRemovedTransportWithPayment(cartUuid);

        const { rerender } = renderHook(useCartModificationsSideEffects, { wrapper: StrictMode });
        rerender();
        act(() => useSessionStore.getState().dismissCartModifications());

        expect(changePaymentInCartMock).toHaveBeenCalledOnce();
        expect(changePaymentInCartMock).toHaveBeenCalledWith(null, null, cartUuid);
    });

    test('removes the payment of the cart each batch came from', () => {
        renderHook(useCartModificationsSideEffects);

        receiveRemovedTransportWithPayment('cart-1');
        receiveRemovedTransportWithPayment('cart-2');

        expect(changePaymentInCartMock.mock.calls).toEqual([
            [null, null, 'cart-1'],
            [null, null, 'cart-2'],
        ]);
    });

    test('keeps the payment when the modifications keep the transport', () => {
        renderHook(useCartModificationsSideEffects);

        receive(priceChange, true);

        expect(showMessageEventMock).toHaveBeenCalledOnce();
        expect(changePaymentInCartMock).not.toHaveBeenCalled();
    });
});
