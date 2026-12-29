import { useAuthorization } from 'components/providers/AuthorizationProvider';
import { useDomainConfig } from 'components/providers/DomainConfigProvider';
import { TypeCartFragment } from 'graphql/requests/cart/fragments/CartFragment.generated';
import { useAddProductsToCartMutation } from 'graphql/requests/cart/mutations/AddProductsToCartMutation.generated';
import { GtmProductListNameType } from 'gtm/enums/GtmProductListNameType';
import dynamic from 'next/dynamic';
import { useState } from 'react';
import { usePersistStore } from 'store/usePersistStore';
import { useSessionStore } from 'store/useSessionStore';
import { useIsUserLoggedIn } from 'utils/auth/useIsUserLoggedIn';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { showSuccessMessage } from 'utils/toasts/showSuccessMessage';
import { dispatchBroadcastChannel } from 'utils/useBroadcastChannel';
import { useCurrentCart } from './useCurrentCart';

const NotAddedProductsPopup = dynamic(() =>
    import('components/Blocks/Popup/NotAddedProductsPopup').then((component) => component.NotAddedProductsPopup),
);

// The Frontend API accepts at most this many products in one AddProductsToCart call
export const ADD_PRODUCTS_TO_CART_MAX_ITEMS = 100;

const splitIntoChunks = (productUuids: string[]): string[][] =>
    Array.from({ length: Math.ceil(productUuids.length / ADD_PRODUCTS_TO_CART_MAX_ITEMS) }, (_, index) =>
        productUuids.slice(index * ADD_PRODUCTS_TO_CART_MAX_ITEMS, (index + 1) * ADD_PRODUCTS_TO_CART_MAX_ITEMS),
    );

export const useAddProductsToCart = (gtmProductListName: GtmProductListNameType) => {
    const { t } = useTranslation();
    const { cart } = useCurrentCart();
    const domainConfig = useDomainConfig();
    const isUserLoggedIn = useIsUserLoggedIn();
    const { canSeePrices } = useAuthorization();
    const [, addProductsToCartMutation] = useAddProductsToCartMutation();
    // covers all calls of one click, the mutation alone would report idle between them
    const [isAddingProductsToCart, setIsAddingProductsToCart] = useState(false);

    const cartUuid = usePersistStore((store) => store.cartUuid);
    const updateCartUuid = usePersistStore((store) => store.updateCartUuid);
    const updatePortalContent = useSessionStore((store) => store.updatePortalContent);

    // Adds one piece of each product, a product already in the cart gets one more piece
    const addProductsToCart = async (productUuids: string[]) => {
        if (isAddingProductsToCart) {
            return;
        }

        setIsAddingProductsToCart(true);

        try {
            await addProductsToCartInChunks(productUuids);
        } finally {
            setIsAddingProductsToCart(false);
        }
    };

    const addProductsToCartInChunks = async (productUuids: string[]) => {
        const previousCartItems = cart?.items ?? [];
        const notAddedProductNames: string[] = [];
        let updatedCart: TypeCartFragment | undefined;
        let hasAddingFailed = false;

        for (const productUuidsChunk of splitIntoChunks(productUuids)) {
            const addProductsToCartResponse = await addProductsToCartMutation({
                input: {
                    cartUuid: updatedCart?.uuid ?? cartUuid,
                    items: productUuidsChunk.map((productUuid) => ({ productUuid, quantity: 1 })),
                },
            });
            const chunkCart = addProductsToCartResponse.data?.AddProductsToCart;

            // the error itself is shown by the error exchange, the products added by earlier calls stay in the cart
            if (addProductsToCartResponse.error || !chunkCart) {
                hasAddingFailed = true;

                break;
            }

            updatedCart = chunkCart;
            notAddedProductNames.push(
                ...chunkCart.modifications.multipleAddedProductModifications.notAddedProductNames,
            );
        }

        if (!updatedCart) {
            return;
        }

        updateCartUuid(updatedCart.uuid);
        dispatchBroadcastChannel('refetchCart', domainConfig.domainId);

        const cartForGtm = updatedCart;
        import('gtm/handlers/onGtmAddCartItemsEventHandler').then(({ onGtmAddCartItemsEventHandler }) => {
            onGtmAddCartItemsEventHandler(
                previousCartItems,
                cartForGtm,
                domainConfig,
                isUserLoggedIn,
                !canSeePrices,
                gtmProductListName,
            );
        });

        if (hasAddingFailed) {
            return;
        }

        if (notAddedProductNames.length === 0) {
            showSuccessMessage(t('All products were added to your cart.'));

            return;
        }

        updatePortalContent(
            <NotAddedProductsPopup
                notAddedProductNames={notAddedProductNames}
                title={t('Products were added to your cart')}
            />,
        );
    };

    return { addProductsToCart, isAddingProductsToCart };
};
