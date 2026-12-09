import { renderHook } from '@testing-library/react';
import { useChangeTransportInCart } from 'utils/cart/useChangeTransportInCart';
import { describe, expect, test, vi } from 'vitest';

const { changeTransportInCartMutationMock, loadCartMock } = vi.hoisted(() => ({
    changeTransportInCartMutationMock: vi.fn(),
    loadCartMock: vi.fn(),
}));

vi.mock('components/providers/AuthorizationProvider', () => ({
    useAuthorization: () => ({ canSeePrices: true }),
}));

vi.mock('graphql/requests/cart/mutations/ChangeTransportInCartMutation.generated', () => ({
    useChangeTransportInCartMutation: () => [{ fetching: false }, changeTransportInCartMutationMock],
}));

vi.mock('gtm/handlers/onGtmTransportChangeEventHandler', () => ({
    onGtmTransportChangeEventHandler: vi.fn(),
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

describe('useChangeTransportInCart', () => {
    test('reloads the cart when the transport change fails, because the cart already shows the new transport', async () => {
        changeTransportInCartMutationMock.mockResolvedValue({ error: new Error('Transport is not available.') });
        const { result } = renderHook(() => useChangeTransportInCart());

        const changedCart = await result.current.changeTransportInCart('transport-uuid', null);

        expect(changedCart).toBeNull();
        expect(loadCartMock).toHaveBeenCalledTimes(1);
    });
});
