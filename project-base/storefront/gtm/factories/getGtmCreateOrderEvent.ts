import { TypeCartFragment } from 'graphql/requests/cart/fragments/CartFragment.generated';
import { TypePromoCodeFragment } from 'graphql/requests/cart/fragments/PromoCodeFragment.generated';
import { TypeSimplePaymentFragment } from 'graphql/requests/payments/fragments/SimplePaymentFragment.generated';
import { GtmEventType } from 'gtm/enums/GtmEventType';
import { mapGtmCartItemType, mergeGtmCartItemsWithSameId } from 'gtm/mappers/mapGtmCartItemType';
import { mapGtmServiceCartItems } from 'gtm/mappers/mapGtmServiceCartItems';
import { mapGtmShippingInfo } from 'gtm/mappers/mapGtmShippingInfo';
import { GtmCreateOrderEventOrderPartType, GtmCreateOrderEventType } from 'gtm/types/events';
import { GtmReviewConsentsType, GtmUserInfoType } from 'gtm/types/objects';
import { getGtmPriceBasedOnVisibility } from 'gtm/utils/getGtmPriceBasedOnVisibility';
import { getGtmUserInfo } from 'gtm/utils/getGtmUserInfo';
import { ContactInformation } from 'store/slices/createContactInformationSlice';
import { CurrentCustomerType } from 'types/customer';
import { DomainConfigType } from 'utils/domain/domainConfig';
import { isPriceVisible } from 'utils/mappers/price';
import { StoreOrPacketeryPoint } from 'utils/packetery/types';

export const getGtmCreateOrderEvent = (
    gtmCreateOrderEventOrderPart: GtmCreateOrderEventOrderPartType,
    gtmCreateOrderEventUserPart: GtmUserInfoType,
    arePricesHidden: boolean,
    isPaymentSuccessful?: boolean,
): GtmCreateOrderEventType => ({
    event: GtmEventType.create_order,
    ecommerce: {
        ...gtmCreateOrderEventOrderPart,
        isPaymentSuccessful,
        arePricesHidden,
    },
    user: gtmCreateOrderEventUserPart,
    _clear: true,
});

export const getGtmCreateOrderEventOrderPart = (
    cart: TypeCartFragment,
    payment: TypeSimplePaymentFragment,
    promoCodes: TypePromoCodeFragment[],
    orderNumber: string,
    reviewConsents: GtmReviewConsentsType | undefined,
    domainConfig: DomainConfigType,
    pickupPlace: StoreOrPacketeryPoint | null,
): GtmCreateOrderEventOrderPartType => {
    const voucherAmountWithoutVat = sumVisiblePrices(
        cart.giftVouchers.map((giftVoucher) => giftVoucher.valueWithoutVat),
    );
    const voucherAmountWithVat = sumVisiblePrices(cart.giftVouchers.map((giftVoucher) => giftVoucher.valueWithVat));
    const { transportDetail, transportExtra } = mapGtmShippingInfo(pickupPlace);

    return {
        currencyCode: domainConfig.currencyCode,
        id: orderNumber,
        valueWithoutVat: getGtmPriceBasedOnVisibility(cart.totalItemsPrice.priceWithoutVat),
        valueWithVat: getGtmPriceBasedOnVisibility(cart.totalItemsPrice.priceWithVat),
        vatAmount: getGtmPriceBasedOnVisibility(cart.totalItemsPrice.vatAmount),
        paymentPriceWithoutVat: getGtmPriceBasedOnVisibility(payment.price.priceWithoutVat),
        paymentPriceWithVat: getGtmPriceBasedOnVisibility(payment.price.priceWithVat),
        transportPriceWithoutVat: cart.transport
            ? getGtmPriceBasedOnVisibility(cart.transport.price.priceWithoutVat)
            : null,
        transportPriceWithVat: cart.transport ? getGtmPriceBasedOnVisibility(cart.transport.price.priceWithVat) : null,
        transportType: cart.transport?.name,
        transportDetail,
        transportExtra,
        discountAmountWithoutVat: getGtmPriceBasedOnVisibility(cart.totalDiscountPrice.priceWithoutVat),
        discountAmountWithVat: getGtmPriceBasedOnVisibility(cart.totalDiscountPrice.priceWithVat),
        promoCodes: promoCodes.map(({ code }) => code),
        coupons: promoCodes.map(({ code }) => code),
        voucherAmountWithoutVat,
        voucherAmountWithVat,
        voucherName: cart.giftVouchers.map((giftVoucher) => giftVoucher.productName ?? giftVoucher.code),
        paymentType: payment.name,
        ...(reviewConsents !== undefined && { reviewConsents }),
        products: [
            ...mergeGtmCartItemsWithSameId(
                cart.items.map((cartItem, index) => mapGtmCartItemType(cartItem, domainConfig.url, index)),
            ),
            ...mapGtmServiceCartItems(cart.items),
        ],
    };
};

const sumVisiblePrices = (prices: string[]): number | null =>
    prices.every(isPriceVisible) ? prices.reduce((totalAmount, price) => totalAmount + parseFloat(price), 0) : null;

export const getGtmCreateOrderEventUserPart = (
    user: CurrentCustomerType | null | undefined,
    userContactInformation: ContactInformation,
    pickupPlace?: StoreOrPacketeryPoint | null,
    ipAddress?: string,
): GtmUserInfoType => getGtmUserInfo(user, userContactInformation, pickupPlace, ipAddress);
