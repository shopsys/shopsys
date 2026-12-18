import { renderHook } from '@testing-library/react';
import { TypeCartFragment } from 'graphql/requests/cart/fragments/CartFragment.generated';
import { useSessionStore } from 'store/useSessionStore';
import { useChangeTransportInCart } from 'utils/cart/useChangeTransportInCart';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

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

const initialSessionState = useSessionStore.getState();

describe('useChangeTransportInCart', () => {
    beforeEach(() => {
        useSessionStore.setState(initialSessionState, true);
    });

    afterEach(() => {
        useSessionStore.setState(initialSessionState, true);
    });

    test('reloads the cart when the transport change fails, because the cart already shows the new transport', async () => {
        changeTransportInCartMutationMock.mockResolvedValue({ error: new Error('Transport is not available.') });
        const { result } = renderHook(() => useChangeTransportInCart());

        const changedCart = await result.current.changeTransportInCart('transport-uuid', null);

        expect(changedCart).toBeNull();
        expect(loadCartMock).toHaveBeenCalledTimes(1);
    });

    test('shows the last confirmed cart when the transport change fails and the cart cannot be reloaded', async () => {
        const confirmedCart = { uuid: 'cart-uuid', transport: null } as TypeCartFragment;
        useSessionStore.getState().setCart(confirmedCart, 'cart-uuid');
        changeTransportInCartMutationMock.mockImplementation(async () => {
            useSessionStore
                .getState()
                .setCart({ ...confirmedCart, transport: { uuid: 'transport-uuid' } } as TypeCartFragment, 'cart-uuid');

            return { error: new Error('Failed to fetch') };
        });
        const { result } = renderHook(() => useChangeTransportInCart());

        await result.current.changeTransportInCart('transport-uuid', null);

        expect(useSessionStore.getState().cart).toBe(confirmedCart);
    });
});
