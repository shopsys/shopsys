import { ExpectedDeliveryDateSummary } from 'components/Blocks/ExpectedDeliveryDateInfo/ExpectedDeliveryDateSummary';
import { OrderItemDiscountCard } from 'components/Blocks/OrderItemDiscountCard/OrderItemDiscountCard';
import { OrderItemGiftCard } from 'components/Blocks/OrderItemGiftCard/OrderItemGiftCard';
import { OrderItemProductCard } from 'components/Blocks/OrderItemProductCard/OrderItemProductCard';
import { TypeOrderDetailItemFragment } from 'graphql/requests/orders/fragments/OrderDetailItemFragment.generated';
import { TypeOrderItemTypeEnum } from 'graphql/types';
import { twJoin } from 'tailwind-merge';
import { useFormatPrice } from 'utils/formatting/useFormatPrice';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { mapOrderItemAdditionalServiceSummaryLines } from 'utils/mappers/additionalServices';
import { getIncludedPromotionUuids } from 'utils/mappers/order';

type OrderConfirmationProductsProps = {
    expectedDeliveryDate: string | null;
    items: TypeOrderDetailItemFragment[] | undefined;
};

export const OrderConfirmationProducts: FC<OrderConfirmationProductsProps> = ({ expectedDeliveryDate, items }) => {
    const { t } = useTranslation();
    const formatPrice = useFormatPrice();

    if (!items) {
        return null;
    }

    const includedPromotionUuids = getIncludedPromotionUuids(items);

    return (
        <div className="flex flex-col gap-2">
            <span className="h4">{t('Your order')}</span>

            <ExpectedDeliveryDateSummary expectedDeliveryDate={expectedDeliveryDate} />

            <div className="relative">
                <ul className={twJoin('flex max-h-125 flex-col gap-2 overflow-y-auto', items.length > 3 && 'pb-10')}>
                    {items.map((item) => {
                        if (item.type === TypeOrderItemTypeEnum.Product) {
                            return (
                                <OrderItemProductCard
                                    key={item.uuid}
                                    additionalServices={mapOrderItemAdditionalServiceSummaryLines(
                                        item.relatedItems,
                                        formatPrice,
                                    )}
                                    areAdditionalServicePricesHighlighted={false}
                                    categoryName={item.product?.mainCategory?.name}
                                    freeQuantity={null}
                                    fullName={item.name}
                                    mainImage={item.product?.mainImage}
                                    price={item}
                                    quantity={item.quantity}
                                    unit={item.unit}
                                />
                            );
                        }

                        if (item.type === TypeOrderItemTypeEnum.ProductGift) {
                            return (
                                <OrderItemGiftCard
                                    key={item.uuid}
                                    categoryName={item.product?.mainCategory?.name}
                                    fullName={item.name}
                                    mainImage={item.product?.mainImage}
                                    unitPrice={item.unitPrice.priceWithVat}
                                    totalPrice={item.totalPrice.priceWithVat}
                                    quantity={item.quantity}
                                    unit={item.unit}
                                />
                            );
                        }

                        if (
                            item.type === TypeOrderItemTypeEnum.Discount ||
                            item.type === TypeOrderItemTypeEnum.Promotion
                        ) {
                            return (
                                <OrderItemDiscountCard
                                    key={item.uuid}
                                    name={item.name}
                                    price={
                                        includedPromotionUuids.has(item.uuid) ? undefined : item.totalPrice.priceWithVat
                                    }
                                />
                            );
                        }

                        return null;
                    })}
                </ul>

                {items.length > 3 && (
                    <div className="pointer-events-none absolute right-0 bottom-0 left-0 h-20 bg-linear-to-t from-white to-transparent" />
                )}
            </div>
        </div>
    );
};
