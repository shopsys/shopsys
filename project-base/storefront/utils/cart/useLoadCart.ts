import {
    GetCartMutationDocument,
    TypeGetCartMutation,
    TypeGetCartMutationVariables,
} from 'graphql/requests/cart/mutations/GetCartMutation.generated';
import { useCallback } from 'react';
import { usePersistStoreApi } from 'store/usePersistStore';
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

        try {
            await client
                .mutation<TypeGetCartMutation, TypeGetCartMutationVariables>(GetCartMutationDocument, {
                    input: { cartUuid },
                })
                .toPromise();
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
