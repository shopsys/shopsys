import { handleCartModifications } from 'connectors/cart/Cart';
import { useCallback, useEffect, useEffectEvent } from 'react';
import { usePersistStore } from 'store/usePersistStore';
import { useIsUserLoggedIn } from 'utils/auth/useIsUserLoggedIn';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { useRefetchOnTabFocus } from 'utils/useRefetchOnTabFocus';
import { useChangePaymentInCart } from './useChangePaymentInCart';
import { useCurrentCart } from './useCurrentCart';
import { useLoadCart } from './useLoadCart';

export const useReloadCart = (): void => {
    const { modifications } = useCurrentCart();
    const { changePaymentInCart } = useChangePaymentInCart();
    const { t } = useTranslation();
    const loadCart = useLoadCart();
    const cartUuid = usePersistStore((store) => store.cartUuid);
    const isUserLoggedIn = useIsUserLoggedIn();

    const refetchCart = useCallback(() => {
        if (!cartUuid && !isUserLoggedIn) {
            return;
        }

        loadCart();
    }, [loadCart, cartUuid, isUserLoggedIn]);

    useRefetchOnTabFocus(refetchCart);

    const onHandleModifications = useEffectEvent(() => {
        if (modifications) {
            handleCartModifications(modifications, t, changePaymentInCart);
        }
    });

    useEffect(() => {
        if (modifications) {
            onHandleModifications();
        }
    }, [modifications]);
};
