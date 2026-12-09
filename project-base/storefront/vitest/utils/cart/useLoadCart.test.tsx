import { renderHook } from '@testing-library/react';
import { TypeCartFragment } from 'graphql/requests/cart/fragments/CartFragment.generated';
import { GetCartMutationDocument } from 'graphql/requests/cart/mutations/GetCartMutation.generated';
import { useSessionStore } from 'store/useSessionStore';
import { useLoadCart } from 'utils/cart/useLoadCart';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

const { state, mutationMock } = vi.hoisted(() => ({
    state: { cartUuid: 'guest-cart' as string | null },
    mutationMock: vi.fn(),
}));

vi.mock('urql', () => ({
    useClient: () => ({ mutation: mutationMock }),
}));

vi.mock('store/usePersistStore', () => ({
    usePersistStoreApi: () => ({ getState: () => state }),
}));

type PendingCartLoad = {
    finish: (loadedCart?: TypeCartFragment | null) => void;
    finishWithoutCartData: () => void;
    fail: (error: Error) => void;
};

const mockPendingCartLoads = (): PendingCartLoad[] => {
    const pendingCartLoads: PendingCartLoad[] = [];

    mutationMock.mockImplementation(() => ({
        toPromise: () =>
            new Promise((resolve, reject) => {
                pendingCartLoads.push({
                    finish: (loadedCart = null) => resolve({ data: { GetCart: loadedCart } }),
                    finishWithoutCartData: () => resolve({ error: new Error('Failed to fetch') }),
                    fail: reject,
                });
            }),
    }));

    return pendingCartLoads;
};

const cart = { uuid: 'guest-cart', items: [{ uuid: 'cart-item' }] } as unknown as TypeCartFragment;
const cartWithoutItems = { uuid: 'guest-cart', items: [] } as unknown as TypeCartFragment;
const initialSessionState = useSessionStore.getState();

describe('useLoadCart', () => {
    beforeEach(() => {
        state.cartUuid = 'guest-cart';
        useSessionStore.setState(initialSessionState, true);
    });

    afterEach(() => {
        useSessionStore.setState(initialSessionState, true);
    });

    test('sends a single request when the cart is requested again before it is loaded', async () => {
        const pendingCartLoads = mockPendingCartLoads();
        const { result } = renderHook(() => useLoadCart());

        const firstLoad = result.current();
        const secondLoad = result.current();
        pendingCartLoads[0].finish();
        await Promise.all([firstLoad, secondLoad]);

        expect(mutationMock).toHaveBeenCalledTimes(1);
        expect(mutationMock).toHaveBeenCalledWith(GetCartMutationDocument, { input: { cartUuid: 'guest-cart' } });
    });

    test('loads the current cart when the cart UUID changed while another cart was loading', async () => {
        const pendingCartLoads = mockPendingCartLoads();
        const { result } = renderHook(() => useLoadCart());

        const guestCartLoad = result.current();
        state.cartUuid = null;
        result.current();
        pendingCartLoads[0].finish();
        await vi.waitFor(() => expect(pendingCartLoads).toHaveLength(2));
        pendingCartLoads[1].finish();
        await guestCartLoad;

        expect(mutationMock).toHaveBeenCalledTimes(2);
        expect(mutationMock).toHaveBeenLastCalledWith(GetCartMutationDocument, { input: { cartUuid: null } });
    });

    test('can load the cart again after the request throws', async () => {
        const pendingCartLoads = mockPendingCartLoads();
        const { result } = renderHook(() => useLoadCart());

        const failedLoad = result.current();
        pendingCartLoads[0].fail(new Error('Failed to fetch'));
        await expect(failedLoad).rejects.toThrow('Failed to fetch');
        const nextLoad = result.current();
        pendingCartLoads[1].finish();
        await nextLoad;

        expect(mutationMock).toHaveBeenCalledTimes(2);
    });

    test('keeps the loaded cart together with the cart UUID it was loaded for', async () => {
        const pendingCartLoads = mockPendingCartLoads();
        const { result } = renderHook(() => useLoadCart());

        const cartLoad = result.current();
        pendingCartLoads[0].finish(cart);
        await cartLoad;

        expect(useSessionStore.getState().cart).toBe(cart);
        expect(useSessionStore.getState().cartLookupUuid).toBe('guest-cart');
    });

    test('keeps a missing cart of a logged-in customer as an empty cart', async () => {
        state.cartUuid = null;
        const pendingCartLoads = mockPendingCartLoads();
        const { result } = renderHook(() => useLoadCart());

        const cartLoad = result.current();
        pendingCartLoads[0].finish(null);
        await cartLoad;

        expect(useSessionStore.getState().cart).toBeNull();
        expect(useSessionStore.getState().cartLookupUuid).toBeNull();
    });

    test('keeps the cart confirmed by a cart mutation when the cart loaded before the mutation arrives later', async () => {
        useSessionStore.getState().setCart(cart, 'guest-cart');
        const pendingCartLoads = mockPendingCartLoads();
        const { result } = renderHook(() => useLoadCart());

        const cartLoad = result.current();
        useSessionStore.getState().setCart(cartWithoutItems, 'guest-cart');
        pendingCartLoads[0].finish(cart);
        await cartLoad;

        expect(useSessionStore.getState().cart).toBe(cartWithoutItems);
    });

    test('keeps the current cart when the cart cannot be loaded', async () => {
        useSessionStore.getState().setCart(cart, 'guest-cart');
        const pendingCartLoads = mockPendingCartLoads();
        const { result } = renderHook(() => useLoadCart());

        const cartLoad = result.current();
        pendingCartLoads[0].finishWithoutCartData();
        await cartLoad;

        expect(useSessionStore.getState().cart).toBe(cart);
    });
});
