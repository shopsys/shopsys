import {
    GetCartMutationDocument,
    TypeGetCartMutation,
    TypeGetCartMutationVariables,
} from 'graphql/requests/cart/mutations/GetCartMutation.generated';
import { useCallback } from 'react';
import { usePersistStoreApi } from 'store/usePersistStore';
import { useSessionStore } from 'store/useSessionStore';
import { useClient } from 'urql';

let cartUuidBeingLoaded: string | null | undefined;
let isAnotherCartRequested = false;

export const useLoadCart = () => {
    const client = useClient();
    const persistStoreApi = usePersistStoreApi();

    const loadCart = useCallback(async (): Promise<void> => {
        const cartUuid = persistStoreApi.getState().cartUuid;

        if (cartUuidBeingLoaded !== undefined) {
            isAnotherCartRequested = cartUuidBeingLoaded !== cartUuid;

            return;
        }

        cartUuidBeingLoaded = cartUuid;
        const cartBeforeLoading = useSessionStore.getState().cart;

        try {
            const getCartResult = await client
                .mutation<TypeGetCartMutation, TypeGetCartMutationVariables>(GetCartMutationDocument, {
                    input: { cartUuid },
                })
                .toPromise();
            const loadedCart = getCartResult.data?.GetCart;
            const { cart, setCart } = useSessionStore.getState();
            const isCartChangedDuringLoading = cart !== cartBeforeLoading;

            if (loadedCart !== undefined && !isCartChangedDuringLoading) {
                setCart(loadedCart, cartUuid);
            }
        } finally {
            cartUuidBeingLoaded = undefined;
        }

        if (isAnotherCartRequested) {
            isAnotherCartRequested = false;
            await loadCart();
        }
    }, [client, persistStoreApi]);

    return loadCart;
};
