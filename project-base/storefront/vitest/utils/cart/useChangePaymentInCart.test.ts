import { renderHook } from '@testing-library/react';
import { useChangePaymentInCart } from 'utils/cart/useChangePaymentInCart';
import { describe, expect, test, vi } from 'vitest';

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

describe('useChangePaymentInCart', () => {
    test('reloads the cart when the payment change fails, because the cart already shows the new payment', async () => {
        changePaymentInCartMutationMock.mockResolvedValue({ error: new Error('Payment is not available.') });
        const { result } = renderHook(() => useChangePaymentInCart());

        const changedCart = await result.current.changePaymentInCart('payment-uuid', null);

        expect(changedCart).toBeNull();
        expect(loadCartMock).toHaveBeenCalledTimes(1);
    });
});
