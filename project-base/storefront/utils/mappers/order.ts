import { TypeOrderDetailItemFragment } from 'graphql/requests/orders/fragments/OrderDetailItemFragment.generated';
import { TypeOrderItemTypeEnum } from 'graphql/types';
import { isPriceVisible, mapPriceForCalculations } from './price';

const getOrderItemByType = <T extends { type: TypeOrderItemTypeEnum }>(
    items: T[] | null | undefined,
    type: TypeOrderItemTypeEnum,
): T | undefined => items?.find((item) => item.type === type);

export const getOrderTransportItem = <T extends { type: TypeOrderItemTypeEnum }>(items: T[] | null | undefined) =>
    getOrderItemByType(items, TypeOrderItemTypeEnum.Transport);

export const getOrderPaymentItem = <T extends { type: TypeOrderItemTypeEnum }>(items: T[] | null | undefined) =>
    getOrderItemByType(items, TypeOrderItemTypeEnum.Payment);

export const getOrderRoundingItem = <T extends { type: TypeOrderItemTypeEnum }>(items: T[] | null | undefined) =>
    getOrderItemByType(items, TypeOrderItemTypeEnum.Rounding);

type OrderItemPrices = Pick<TypeOrderDetailItemFragment, 'totalPrice' | 'totalPriceBeforeDiscount' | 'relatedItems'>;

const getPromotions = (item: Pick<OrderItemPrices, 'relatedItems'>) =>
    item.relatedItems.filter((related) => related.type === TypeOrderItemTypeEnum.Promotion);

export const getIncludedPromotionUuids = (items: TypeOrderDetailItemFragment[]) =>
    new Set(
        items
            .filter((item) => item.type === TypeOrderItemTypeEnum.Product)
            .flatMap((item) => getPromotions(item).map((promotion) => promotion.uuid)),
    );

export const getOrderProductDisplayPrices = (item: OrderItemPrices) => {
    const totalPrice = item.totalPrice.priceWithVat;
    const totalPriceBeforeDiscount = item.totalPriceBeforeDiscount?.priceWithVat;
    const promotions = getPromotions(item);

    if (promotions.length === 0) {
        return { totalPrice, totalPriceBeforeDiscount };
    }

    const amounts = [totalPrice, ...promotions.map((promotion) => promotion.totalPrice.priceWithVat)];

    if (!amounts.every(isPriceVisible)) {
        return { totalPrice: '***', totalPriceBeforeDiscount };
    }

    const discountedPrice = amounts.reduce((sum, amount) => sum + mapPriceForCalculations(amount), 0);

    return {
        totalPrice: String(Number(discountedPrice.toFixed(6))),
        totalPriceBeforeDiscount: totalPriceBeforeDiscount ?? totalPrice,
    };
};
