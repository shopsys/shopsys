import { useAuthorization } from 'components/providers/AuthorizationProvider';
import { useCartQuery } from 'graphql/requests/cart/queries/CartQuery.generated';
import { useEffect } from 'react';
import { usePersistStore } from 'store/usePersistStore';
import { useSessionStore } from 'store/useSessionStore';
import { CurrentCartType } from 'types/cart';
import { useIsUserLoggedIn } from 'utils/auth/useIsUserLoggedIn';
import { getSelectedPickupPlace } from 'utils/cart/pickupPlaceCalculations';
import { usePacketeryPickupPoint } from 'utils/packetery/usePacketeryPickupPoint';

export const useCurrentCart = (fromCache = true): CurrentCartType => {
    const isUserLoggedIn = useIsUserLoggedIn();
    const cartUuid = usePersistStore((store) => store.cartUuid);
    const packeteryPickupPoint = usePacketeryPickupPoint();
    const isCartHydrated = useSessionStore((s) => s.isCartHydrated);
    const isCartStale = useSessionStore((s) => s.isCartStale);
    const updatePageLoadingState = useSessionStore((s) => s.updatePageLoadingState);
    const isWithCart = isUserLoggedIn || !!cartUuid;
    const { canCreateOrder } = useAuthorization();

    useEffect(() => {
        updatePageLoadingState({ isCartHydrated: true });
    }, [updatePageLoadingState]);

    const [{ data: fetchedCartData, fetching: isCartFetching }, fetchCart] = useCartQuery({
        variables: { cartUuid },
        pause: !isCartHydrated || isCartStale || !isWithCart || !canCreateOrder,
        requestPolicy: fromCache ? 'cache-first' : 'network-only',
    });

    let cart: CurrentCartType['cart'];
    if (isCartHydrated && !isCartStale) {
        if (isWithCart) {
            cart = fetchedCartData?.cart;
        } else {
            cart = null;
        }
    }
    return {
        fetchCart: () => {
            if (isWithCart && !isCartStale) {
                fetchCart();
            }
        },
        cart,
        isCartFetchingOrUnavailable: cart === undefined || isCartFetching,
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
