import { useAuthorization } from 'components/providers/AuthorizationProvider';
import { TypeCartFragment } from 'graphql/requests/cart/fragments/CartFragment.generated';
import { useChangePaymentInCartMutation } from 'graphql/requests/cart/mutations/ChangePaymentInCartMutation.generated';
import { useGtmCartInfo } from 'gtm/utils/useGtmCartInfo';
import { usePersistStore } from 'store/usePersistStore';
import { useSessionStore } from 'store/useSessionStore';
import { useLatest } from 'utils/ui/useLatest';
import { useLoadCart } from './useLoadCart';

export type ChangePaymentInCart = (
    newPaymentUuid: string | null,
    newGoPayBankSwift: string | null,
) => Promise<TypeCartFragment | undefined | null>;

export const useChangePaymentInCart = () => {
    const [{ fetching: isChangingPaymentInCart }, changePaymentInCartMutation] = useChangePaymentInCartMutation();
    const cartUuid = usePersistStore((store) => store.cartUuid);
    const { gtmCartInfo } = useGtmCartInfo();
    const { canSeePrices } = useAuthorization();
    const loadCart = useLoadCart();

    const gtmCart = useLatest(gtmCartInfo);

    const changePaymentInCart: ChangePaymentInCart = async (newPaymentUuid, newGoPayBankSwift) => {
        const cartBeforeChange = useSessionStore.getState().cart;
        const changePaymentResult = await changePaymentInCartMutation(
            {
                input: { paymentUuid: newPaymentUuid, paymentGoPayBankSwift: newGoPayBankSwift, cartUuid },
            },
            { additionalTypenames: ['dedup'] },
        );

        // EXTEND PAYMENT MODIFICATIONS HERE

        if (changePaymentResult.error !== undefined) {
            if (cartBeforeChange !== undefined) {
                useSessionStore.getState().setCart(cartBeforeChange, cartUuid);
            }

            loadCart();

            return null;
        }

        import('gtm/handlers/onGtmPaymentChangeEventHandler').then(({ onGtmPaymentChangeEventHandler }) => {
            onGtmPaymentChangeEventHandler(
                gtmCart.current,
                changePaymentResult.data?.ChangePaymentInCart.payment ?? null,
                !canSeePrices,
            );
        });

        return changePaymentResult.data?.ChangePaymentInCart;
    };

    return { changePaymentInCart, isChangingPaymentInCart };
};
