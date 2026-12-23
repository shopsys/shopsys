import { TypeCartFragment } from 'graphql/requests/cart/fragments/CartFragment.generated';
import { TypeCartItemFragment } from 'graphql/requests/cart/fragments/CartItemFragment.generated';
import { GtmEventType } from 'gtm/enums/GtmEventType';
import { GtmProductListNameType } from 'gtm/enums/GtmProductListNameType';
import { pushGtmCartItemsEvent } from 'gtm/utils/pushGtmCartItemsEvent';
import { DomainConfigType } from 'utils/domain/domainConfig';
import { onGtmAddCartItemsEventHandler } from './onGtmAddCartItemsEventHandler';

export const onGtmRepeatOrderEventHandler = (
    previousCartItems: TypeCartItemFragment[],
    updatedCart: TypeCartFragment,
    domainConfig: DomainConfigType,
    isUserLoggedIn: boolean,
    arePricesHidden: boolean,
    shouldMerge: boolean,
): void => {
    if (!shouldMerge) {
        pushGtmCartItemsEvent(
            GtmEventType.remove_from_cart,
            previousCartItems,
            domainConfig,
            arePricesHidden,
            GtmProductListNameType.repeat_order,
        );
    }

    onGtmAddCartItemsEventHandler(
        shouldMerge ? previousCartItems : [],
        updatedCart,
        domainConfig,
        isUserLoggedIn,
        arePricesHidden,
        GtmProductListNameType.repeat_order,
    );
};
