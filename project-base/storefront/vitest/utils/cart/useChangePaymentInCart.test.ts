import { renderHook } from '@testing-library/react';
import { TypeCartFragment } from 'graphql/requests/cart/fragments/CartFragment.generated';
import { useSessionStore } from 'store/useSessionStore';
import { useChangePaymentInCart } from 'utils/cart/useChangePaymentInCart';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

const { changePaymentInCartMutationMock, loadCartMock } = vi.hoisted(() => ({
    changePaymentInCartMutationMock: vi.fn(),
    loadCartMock: vi.fn(),
}));

vi.mock('components/providers/AuthorizationProvider', () => ({
    useAuthorization: () => ({ canSeePrices: true }),
}));

vi.mock('graphql/requests/cart/mutations/ChangePaymentInCartMutation.generated', () => ({
    useChangePaymentInCartMutation: () => [{ fetching: false }, changePaymentInCartMutationMock],
}));

vi.mock('gtm/handlers/onGtmPaymentChangeEventHandler', () => ({
    onGtmPaymentChangeEventHandler: vi.fn(),
}));

vi.mock('gtm/utils/useGtmCartInfo', () => ({
    useGtmCartInfo: () => ({ gtmCartInfo: null }),
}));

vi.mock('store/usePersistStore', () => ({
    usePersistStore: (selector: (state: { cartUuid: string }) => unknown) => selector({ cartUuid: 'cart-uuid' }),
}));

vi.mock('utils/cart/useLoadCart', () => ({
    useLoadCart: () => loadCartMock,
}));

const initialSessionState = useSessionStore.getState();

describe('useChangePaymentInCart', () => {
    beforeEach(() => {
        useSessionStore.setState(initialSessionState, true);
    });

    afterEach(() => {
        useSessionStore.setState(initialSessionState, true);
    });

    test('reloads the cart when the payment change fails, because the cart already shows the new payment', async () => {
        changePaymentInCartMutationMock.mockResolvedValue({ error: new Error('Payment is not available.') });
        const { result } = renderHook(() => useChangePaymentInCart());

        const changedCart = await result.current.changePaymentInCart('payment-uuid', null);

        expect(changedCart).toBeNull();
        expect(loadCartMock).toHaveBeenCalledTimes(1);
    });

    test('shows the last confirmed cart when the payment change fails and the cart cannot be reloaded', async () => {
        const confirmedCart = { uuid: 'cart-uuid', payment: null } as TypeCartFragment;
        useSessionStore.getState().setCart(confirmedCart, 'cart-uuid');
        changePaymentInCartMutationMock.mockImplementation(async () => {
            useSessionStore
                .getState()
                .setCart({ ...confirmedCart, payment: { uuid: 'payment-uuid' } } as TypeCartFragment, 'cart-uuid');

            return { error: new Error('Failed to fetch') };
        });
        const { result } = renderHook(() => useChangePaymentInCart());

        await result.current.changePaymentInCart('payment-uuid', null);

        expect(useSessionStore.getState().cart).toBe(confirmedCart);
    });
});
