import { useAuthorization } from 'components/providers/AuthorizationProvider';
import { useEffect } from 'react';
import { usePersistStore } from 'store/usePersistStore';
import { useSessionStore } from 'store/useSessionStore';
import { CurrentCartType } from 'types/cart';
import { useIsUserLoggedIn } from 'utils/auth/useIsUserLoggedIn';
import { getSelectedPickupPlace } from 'utils/cart/pickupPlaceCalculations';
import { useLoadCart } from 'utils/cart/useLoadCart';

export const useCurrentCart = (fromCache = true): CurrentCartType => {
    const isUserLoggedIn = useIsUserLoggedIn();
    const cartUuid = usePersistStore((store) => store.cartUuid);
    const packeteryPickupPoint = usePersistStore((store) => store.packeteryPickupPoint);
    const isCartHydrated = useSessionStore((s) => s.isCartHydrated);
    const isCartStale = useSessionStore((s) => s.isCartStale);
    const loadedCart = useSessionStore((s) => s.cart);
    const loadedCartUuid = useSessionStore((s) => s.loadedCartUuid);
    const updatePageLoadingState = useSessionStore((s) => s.updatePageLoadingState);
    const isWithCart = isUserLoggedIn || !!cartUuid;
    const { canCreateOrder } = useAuthorization();
    const loadCart = useLoadCart();
    const isCartLoadable = isCartHydrated && !isCartStale && isWithCart && canCreateOrder;
    const isCartLoaded = loadedCartUuid === cartUuid;

    useEffect(() => {
        updatePageLoadingState({ isCartHydrated: true });
    }, [updatePageLoadingState]);

    useEffect(() => {
        if (isCartLoadable && !isCartLoaded) {
            loadCart();
        }
    }, [isCartLoadable, isCartLoaded, loadCart]);

    useEffect(() => {
        if (isCartLoadable && !fromCache) {
            loadCart();
        }
    }, [isCartLoadable, fromCache, loadCart]);

    let cart: CurrentCartType['cart'];
    if (isCartHydrated && !isCartStale) {
        if (!isWithCart) {
            cart = null;
        } else if (isCartLoaded) {
            cart = loadedCart;
        }
    }
    return {
        fetchCart: () => {
            if (isWithCart && !isCartStale) {
                loadCart();
            }
        },
        cart,
        isCartFetchingOrUnavailable: cart === undefined,
        transport: cart?.transport ?? null,
        pickupPlace: getSelectedPickupPlace(cart?.transport, cart?.selectedPickupPlaceIdentifier, packeteryPickupPoint),
        payment: cart?.payment ?? null,
        paymentGoPayBankSwift: cart?.paymentGoPayBankSwift ?? null,
        promoCodes: cart?.promoCodes ?? [],
        giftVouchers: cart?.giftVouchers ?? [],
        roundingPrice: cart?.roundingPrice ?? null,
        modifications: cart?.modifications ?? null,
    };
};
