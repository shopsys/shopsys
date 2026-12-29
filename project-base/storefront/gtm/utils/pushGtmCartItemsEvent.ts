import { TypeCartItemFragment } from 'graphql/requests/cart/fragments/CartItemFragment.generated';
import { GtmProductListNameType } from 'gtm/enums/GtmProductListNameType';
import { mapGtmCartItemType, mergeGtmCartItemsWithSameId } from 'gtm/mappers/mapGtmCartItemType';
import { mapGtmServiceCartItems } from 'gtm/mappers/mapGtmServiceCartItems';
import { GtmChangeCartItemEventType } from 'gtm/types/events';
import { GtmCartInfoType, GtmCartProductOrServiceType } from 'gtm/types/objects';
import { gtmSafePushEvent } from 'gtm/utils/gtmSafePushEvent';
import { DomainConfigType } from 'utils/domain/domainConfig';

export const pushGtmCartItemsEvent = (
    eventType: GtmChangeCartItemEventType['event'],
    cartItems: TypeCartItemFragment[],
    domainConfig: DomainConfigType,
    arePricesHidden: boolean,
    gtmProductListName: GtmProductListNameType,
    cart?: GtmCartInfoType,
): void => {
    if (cartItems.length === 0) {
        return;
    }

    const products = [
        ...mergeGtmCartItemsWithSameId(cartItems.map((item) => mapGtmCartItemType(item, domainConfig.url))),
        ...mapGtmServiceCartItems(cartItems),
    ];
    const event: GtmChangeCartItemEventType = {
        event: eventType,
        ecommerce: {
            listName: gtmProductListName,
            currencyCode: domainConfig.currencyCode,
            valueWithoutVat: getProductsValue(products, 'priceWithoutVat'),
            valueWithVat: getProductsValue(products, 'priceWithVat'),
            products,
            arePricesHidden,
        },
        cart,
        _clear: true,
    };

    gtmSafePushEvent(event);
};

const getProductsValue = (
    products: GtmCartProductOrServiceType[],
    priceKey: 'priceWithoutVat' | 'priceWithVat',
): number | null =>
    products.reduce<number | null>((total, product) => {
        const price = product[priceKey];

        return total === null || price === null ? null : total + price * product.quantity;
    }, 0);
