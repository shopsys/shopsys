import { act, renderHook } from '@testing-library/react';
import { TypeCartFragment } from 'graphql/requests/cart/fragments/CartFragment.generated';
import { useSessionStore } from 'store/useSessionStore';
import { useCurrentCart } from 'utils/cart/useCurrentCart';
import { useOrderPagesAccess } from 'utils/cart/useOrderPagesAccess';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

const { state, router, loadCartMock } = vi.hoisted(() => ({
    state: {
        cartUuid: 'guest-cart' as string | null,
        isUserLoggedIn: false,
        packeteryPickupPoint: null,
    },
    router: { replace: vi.fn() },
    loadCartMock: vi.fn(),
}));

vi.mock('components/providers/AuthorizationProvider', () => ({
    useAuthorization: () => ({ canCreateOrder: true }),
}));

vi.mock('components/providers/DomainConfigProvider', () => ({
    useDomainConfig: () => ({ url: 'https://example.com' }),
}));

vi.mock('next/router', () => ({ useRouter: () => router }));

vi.mock('utils/staticUrls/getInternationalizedStaticUrls', () => ({
    getInternationalizedStaticUrls: (urls: string[]) => urls,
}));

vi.mock('utils/cart/useLoadCart', () => ({
    useLoadCart: () => loadCartMock,
}));

vi.mock('store/usePersistStore', () => ({
    usePersistStore: (selector: (store: typeof state) => unknown) => selector(state),
}));

vi.mock('utils/auth/useIsUserLoggedIn', () => ({
    useIsUserLoggedIn: () => state.isUserLoggedIn,
}));

const cart = {
    uuid: 'guest-cart',
    items: [{ uuid: 'cart-item' }],
    transport: {},
    payment: {},
} as unknown as TypeCartFragment;
const initialSessionState = useSessionStore.getState();

describe('cart availability during login', () => {
    beforeEach(() => {
        state.cartUuid = 'guest-cart';
        state.isUserLoggedIn = false;
        useSessionStore.setState(initialSessionState, true);
        useSessionStore.getState().setCart(cart, 'guest-cart');
    });

    afterEach(() => {
        act(() => useSessionStore.setState(initialSessionState, true));
    });

    test('does not expose a cleared guest identity as an empty cart while login finishes', () => {
        const { result, rerender } = renderHook(() => useCurrentCart());
        expect(result.current.cart).toBe(cart);

        act(() => {
            useSessionStore.getState().setCartStale(true);
            state.cartUuid = null;
        });
        rerender();

        expect(result.current.cart).toBeUndefined();
        expect(result.current.isCartUnavailable).toBe(true);
    });

    test('does not load the cart while the customer identity is changing', () => {
        useSessionStore.getState().resetCart();
        useSessionStore.getState().setCartStale(true);
        const { result } = renderHook(() => useCurrentCart());

        act(() => result.current.fetchCart());

        expect(loadCartMock).not.toHaveBeenCalled();
    });

    test('keeps checkout open instead of redirecting to an empty cart during login', () => {
        const { result, rerender } = renderHook(() => useOrderPagesAccess('contact-information'));
        expect(result.current).toBe(true);

        act(() => {
            useSessionStore.getState().setCartStale(true);
            state.cartUuid = null;
        });
        rerender();

        expect(router.replace).not.toHaveBeenCalled();
    });

    test('still redirects a genuinely empty guest cart to the cart page', () => {
        state.cartUuid = null;
        const { result } = renderHook(() => useOrderPagesAccess('contact-information'));

        expect(result.current).toBe(false);
        expect(router.replace).toHaveBeenCalledWith('/cart');
    });

    test('loads the customer cart after a new document resets the temporary state', () => {
        useSessionStore.getState().setCartStale(true);
        useSessionStore.setState(initialSessionState, true);
        state.cartUuid = null;
        state.isUserLoggedIn = true;
        const { result } = renderHook(() => useCurrentCart());

        expect(loadCartMock).toHaveBeenCalledTimes(1);
        expect(result.current.isCartUnavailable).toBe(true);

        act(() => useSessionStore.getState().setCart(cart, null));

        expect(result.current.cart).toBe(cart);
        expect(result.current.isCartUnavailable).toBe(false);
    });
});

describe('cart loading', () => {
    beforeEach(() => {
        state.cartUuid = 'guest-cart';
        state.isUserLoggedIn = false;
        useSessionStore.setState(initialSessionState, true);
    });

    afterEach(() => {
        act(() => useSessionStore.setState(initialSessionState, true));
    });

    test('uses the already loaded cart without loading it again', () => {
        useSessionStore.getState().setCart(cart, 'guest-cart');
        const { result } = renderHook(() => useCurrentCart());

        expect(result.current.cart).toBe(cart);
        expect(loadCartMock).not.toHaveBeenCalled();
    });

    test('does not report a cart loaded for another cart UUID and loads the current one', () => {
        useSessionStore.getState().setCart(cart, 'previous-guest-cart');
        const { result } = renderHook(() => useCurrentCart());

        expect(result.current.cart).toBeUndefined();
        expect(loadCartMock).toHaveBeenCalledTimes(1);
    });

    test('loads the current cart when the cart UUID changes while another cart is loading', () => {
        const { rerender } = renderHook(() => useCurrentCart());
        expect(loadCartMock).toHaveBeenCalledTimes(1);

        state.cartUuid = 'another-guest-cart';
        rerender();

        expect(loadCartMock).toHaveBeenCalledTimes(2);
    });

    test('loads the cart again when the page does not accept the already loaded one', () => {
        useSessionStore.getState().setCart(cart, 'guest-cart');
        renderHook(() => useCurrentCart(false));

        expect(loadCartMock).toHaveBeenCalledTimes(1);
    });

    test('reports no cart to a guest without a cart UUID without loading anything', () => {
        state.cartUuid = null;
        const { result } = renderHook(() => useCurrentCart());

        expect(result.current.cart).toBeNull();
        expect(loadCartMock).not.toHaveBeenCalled();
    });
});
