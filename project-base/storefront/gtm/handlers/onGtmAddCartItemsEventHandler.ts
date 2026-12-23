import { TypeCartFragment } from 'graphql/requests/cart/fragments/CartFragment.generated';
import { TypeCartItemFragment } from 'graphql/requests/cart/fragments/CartItemFragment.generated';
import { GtmEventType } from 'gtm/enums/GtmEventType';
import { GtmProductListNameType } from 'gtm/enums/GtmProductListNameType';
import { getGtmMappedCart } from 'gtm/utils/getGtmMappedCart';
import { pushGtmCartItemsEvent } from 'gtm/utils/pushGtmCartItemsEvent';
import { DomainConfigType } from 'utils/domain/domainConfig';

// Reports what several products added at once changed in the cart, compared with the cart items before
export const onGtmAddCartItemsEventHandler = (
    previousCartItems: TypeCartItemFragment[],
    updatedCart: TypeCartFragment,
    domainConfig: DomainConfigType,
    isUserLoggedIn: boolean,
    arePricesHidden: boolean,
    gtmProductListName: GtmProductListNameType,
): void => {
    const previousQuantities = new Map(previousCartItems.map((item) => [item.uuid, item.quantity]));
    const addedCartItems = updatedCart.items.flatMap((item) => {
        const addedQuantity = item.quantity - (previousQuantities.get(item.uuid) ?? 0);

        return addedQuantity > 0 ? [{ ...item, quantity: addedQuantity }] : [];
    });

    if (addedCartItems.length === 0) {
        return;
    }

    pushGtmCartItemsEvent(
        GtmEventType.add_to_cart,
        addedCartItems,
        domainConfig,
        arePricesHidden,
        gtmProductListName,
        getGtmMappedCart(updatedCart, updatedCart.promoCodes, isUserLoggedIn, domainConfig, updatedCart.uuid),
    );
};
