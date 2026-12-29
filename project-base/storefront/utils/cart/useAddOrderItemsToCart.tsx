import { useAuthorization } from 'components/providers/AuthorizationProvider';
import { useDomainConfig } from 'components/providers/DomainConfigProvider';
import { useAddOrderItemsToCartMutation } from 'graphql/requests/cart/mutations/AddOrderItemsToCartMutation.generated';
import { TypeAddOrderItemsToCartInput } from 'graphql/types';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/router';
import { usePersistStore } from 'store/usePersistStore';
import { useSessionStore } from 'store/useSessionStore';
import { SkeletonEnum } from 'types/skeletons';
import { useIsUserLoggedIn } from 'utils/auth/useIsUserLoggedIn';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { getInternationalizedStaticUrls } from 'utils/staticUrls/getInternationalizedStaticUrls';
import { dispatchBroadcastChannel } from 'utils/useBroadcastChannel';
import { useCurrentCart } from './useCurrentCart';

const NotAddedProductsPopup = dynamic(() =>
    import('components/Blocks/Popup/NotAddedProductsPopup').then((component) => component.NotAddedProductsPopup),
);
const MergeCartsPopup = dynamic(() =>
    import('components/Blocks/Popup/MergeCartsPopup').then((component) => component.MergeCartsPopup),
);

export const useAddOrderItemsToCart = () => {
    const { t } = useTranslation();
    const { cart } = useCurrentCart();
    const router = useRouter();
    const domainConfig = useDomainConfig();
    const isUserLoggedIn = useIsUserLoggedIn();
    const { canSeePrices } = useAuthorization();
    const [cartUrl] = getInternationalizedStaticUrls(['/cart'], domainConfig.url);
    const [, addOrderItemsToCart] = useAddOrderItemsToCartMutation();
    const updateCartUuid = usePersistStore((store) => store.updateCartUuid);
    const updatePortalContent = useSessionStore((store) => store.updatePortalContent);
    const updatePageLoadingState = useSessionStore((store) => store.updatePageLoadingState);
    const storeCurrentFocus = useSessionStore((store) => store.storeCurrentFocus);

    const handleAddingItemsToCart = async (input: TypeAddOrderItemsToCartInput) => {
        const previousCartItems = cart?.items ?? [];
        const addOrderItemsToCartResponse = await addOrderItemsToCart({ input });

        if (addOrderItemsToCartResponse.error) {
            return;
        }

        const newCart = addOrderItemsToCartResponse.data?.AddOrderItemsToCart;
        updateCartUuid(newCart?.uuid ?? null);

        dispatchBroadcastChannel('refetchCart', domainConfig.domainId);

        if (newCart) {
            import('gtm/handlers/onGtmRepeatOrderEventHandler').then(({ onGtmRepeatOrderEventHandler }) => {
                onGtmRepeatOrderEventHandler(
                    previousCartItems,
                    newCart,
                    domainConfig,
                    isUserLoggedIn,
                    !canSeePrices,
                    input.shouldMerge ?? false,
                );
            });

            const notAddedProductNames = newCart.modifications.multipleAddedProductModifications.notAddedProductNames;
            const addedAllProducts = notAddedProductNames.length === 0;
            if (addedAllProducts) {
                updatePageLoadingState({ isPageLoading: true, redirectPageType: SkeletonEnum.Cart });
                router.push(cartUrl);
            } else {
                updatePortalContent(
                    <NotAddedProductsPopup
                        notAddedProductNames={notAddedProductNames}
                        title={t('Products from the order were added to your cart')}
                    />,
                );
            }
        }
    };

    const addOrderItemsToEmptyCart = async (orderUuid: string, orderUrlHash: string | null = null) => {
        storeCurrentFocus();

        if (cart?.items.length) {
            updatePortalContent(
                <MergeCartsPopup
                    mergeOrderItemsWithCurrentCart={mergeOrderItemsWithCurrentCart}
                    orderForPrefillingUrlHash={orderUrlHash}
                    orderForPrefillingUuid={orderUuid}
                />,
            );

            return;
        }
        handleAddingItemsToCart({ orderUuid, orderUrlHash, cartUuid: null, shouldMerge: false });
    };

    const mergeOrderItemsWithCurrentCart = async (
        orderUuid: string,
        orderUrlHash: string | null,
        shouldMerge = false,
    ) => {
        const cartUuid = shouldMerge && cart?.uuid ? cart.uuid : null;
        handleAddingItemsToCart({ orderUuid, orderUrlHash, cartUuid, shouldMerge });
    };

    return addOrderItemsToEmptyCart;
};
