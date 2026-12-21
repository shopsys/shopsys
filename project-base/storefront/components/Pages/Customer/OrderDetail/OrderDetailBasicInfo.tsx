import { ExtendedNextLink } from 'components/Basic/ExtendedNextLink/ExtendedNextLink';
import { Flag } from 'components/Basic/Flag/Flag';
import { WalletIcon } from 'components/Basic/Icon/WalletIcon';
import { ExpectedDeliveryDateSummary } from 'components/Blocks/ExpectedDeliveryDateInfo/ExpectedDeliveryDateSummary';
import { OrderDiscountSummary } from 'components/Blocks/OrderSummary/OrderDiscountSummary';
import { useCurrentCustomerUserReviewedProductUuids } from 'components/Blocks/ProductReviews/useCurrentCustomerUserReviewedProductUuids';
import { Button } from 'components/Forms/Button/Button';
import {
    CustomerRecordCard,
    CustomerRecordColumnInfo,
    CustomerRecordElementWithImage,
    CustomerRecordRowInfo,
} from 'components/Pages/Customer/CustomerRecordElements';
import { CustomerRecordStatusBadge } from 'components/Pages/Customer/CustomerRecordStatusBadge';
import { OrderPaymentStatusBadge } from 'components/Pages/Customer/Orders/OrderPaymentStatusBadge';
import { PaymentsInOrderSelect } from 'components/PaymentsInOrderSelect/PaymentsInOrderSelect';
import { useAuthorization } from 'components/providers/AuthorizationProvider';
import { TIDs } from 'cypress/tids';
import { TypeOrderDetailFragment } from 'graphql/requests/orders/fragments/OrderDetailFragment.generated';
import { TypeOrderItemTypeEnum, TypeOrderStatusEnum } from 'graphql/types';
import { ReactNode } from 'react';
import { twJoin } from 'tailwind-merge';
import { useAddOrderItemsToCart } from 'utils/cart/useAddOrderItemsToCart';
import { useFormatDate } from 'utils/formatting/useFormatDate';
import { useFormatPrice } from 'utils/formatting/useFormatPrice';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { getImageAlt } from 'utils/imageAltText';
import {
    getIncludedPromotionUuids,
    getOrderPaymentItem,
    getOrderRoundingItem,
    getOrderTransportItem,
} from 'utils/mappers/order';
import { isPriceVisible } from 'utils/mappers/price';
import { isProductSellable } from 'utils/product/isProductSellable';
import { OrderDetailOrderItem } from './OrderDetailOrderItem';

type OrderDetailBasicInfoProps = {
    order: TypeOrderDetailFragment;
};

export const OrderDetailBasicInfo: FC<OrderDetailBasicInfoProps> = ({ order }) => {
    const { t } = useTranslation();
    const formatPrice = useFormatPrice();
    const { isLoading: isReviewAvailabilityLoading, reviewedProductUuids: currentCustomerUserReviewedProductUuids } =
        useCurrentCustomerUserReviewedProductUuids();
    const reviewedProductUuids = new Set([
        ...Array.from(currentCustomerUserReviewedProductUuids),
        ...order.reviewedProductUuids,
    ]);
    const { formatDate } = useFormatDate();
    const addOrderItemsToEmptyCart = useAddOrderItemsToCart();
    const { canCreateOrder } = useAuthorization();
    const orderRounding = getOrderRoundingItem(order.items);
    const orderTransport = getOrderTransportItem(order.items);
    const orderPayment = getOrderPaymentItem(order.items);

    const includedPromotionUuids = getIncludedPromotionUuids(order.items);
    const filteredOrderItems = order.items.filter(
        (orderItem) =>
            ![
                TypeOrderItemTypeEnum.Payment,
                TypeOrderItemTypeEnum.Transport,
                TypeOrderItemTypeEnum.Rounding,
                TypeOrderItemTypeEnum.AdditionalService,
            ].includes(orderItem.type),
    );

    const showRepeatOrderButton =
        canCreateOrder && filteredOrderItems.some((item) => item.product !== null && isProductSellable(item.product));

    return (
        <>
            <CustomerRecordCard className="gap-5">
                <CustomerRecordColumnInfo title={t('Order number')}>
                    <span data-tid={TIDs.order_detail_number}>{order.number}</span>
                </CustomerRecordColumnInfo>

                <CustomerRecordColumnInfo title={t('Date of order')}>
                    <span data-tid={TIDs.order_detail_creation_date}>{formatDate(order.creationDate)}</span>
                </CustomerRecordColumnInfo>

                {isPriceVisible(order.totalPrice.priceWithVat) && (
                    <CustomerRecordColumnInfo valueClassName="flex flex-col items-start gap-1" title={t('Price')}>
                        <span>{formatPrice(order.totalPrice.priceWithVat)}</span>

                        <OrderPaymentStatusBadge
                            orderHasExternalPayment={order.hasExternalPayment}
                            orderHasPaymentInProcess={order.hasPaymentInProcess}
                            orderIsPaid={order.isPaid}
                        />
                    </CustomerRecordColumnInfo>
                )}

                <CustomerRecordColumnInfo title={t('Status')}>
                    <CustomerRecordStatusBadge status={order.status} statusType={order.statusType} />
                </CustomerRecordColumnInfo>

                {showRepeatOrderButton && !order.isAwaitingPayment && (
                    <div className="flex shrink-0 gap-4">
                        <Button
                            tid={TIDs.order_detail_repeat_order_button}
                            variant="secondary"
                            aria-label={t('Repeat order number {{ orderNumber }}', {
                                ns: 'accessibility',
                                orderNumber: order.number,
                            })}
                            onClick={() => addOrderItemsToEmptyCart(order.uuid, order.urlHash)}
                        >
                            {t('Repeat order')}
                        </Button>
                    </div>
                )}

                {order.isAwaitingPayment && (
                    <div className="flex flex-col items-center justify-start gap-2.5 xl:flex-row xl:gap-5">
                        <div
                            className={twJoin(
                                'flex size-8 items-center justify-center rounded-full sm:size-11',
                                'bg-background-error text-text-inverted',
                            )}
                        >
                            <WalletIcon className="size-4 sm:size-6" />
                        </div>

                        <span className={twJoin('h5 lg:text-md text-center text-xs sm:text-sm', 'text-text-error')}>
                            {t('Payment failed')}
                        </span>
                    </div>
                )}
            </CustomerRecordCard>

            {order.expectedDeliveryDate !== null && order.statusType !== TypeOrderStatusEnum.Done && (
                <ExpectedDeliveryDateSummary expectedDeliveryDate={order.expectedDeliveryDate} />
            )}

            {canCreateOrder && order.isAwaitingPayment && (
                <PaymentsInOrderSelect orderUrlHash={order.urlHash} orderUuid={order.uuid} />
            )}

            {orderTransport && (
                <OrderDetailRowInfo tid={TIDs.order_detail_transport} title={t('Transport')}>
                    <div className="flex w-full items-center justify-between">
                        <div className="flex flex-col gap-2">
                            <CustomerRecordElementWithImage
                                image={orderTransport.transport?.mainImage?.url}
                                imageAlt={getImageAlt(
                                    orderTransport.transport?.mainImage?.name,
                                    orderTransport.transport?.name || orderTransport.name,
                                )}
                                name={orderTransport.name}
                                tid={TIDs.order_list_transport_and_payment_image}
                            />

                            {order.trackingUrl && (
                                <div>
                                    {t('Tracking package')}
                                    {' - '}
                                    <ExtendedNextLink
                                        href={order.trackingUrl}
                                        target="_blank"
                                        className="text-sm"
                                        aria-label={t('Go to tracking package {{ trackingNumber }}', {
                                            ns: 'accessibility',
                                            trackingNumber: order.trackingNumber,
                                        })}
                                    >
                                        {order.trackingNumber}
                                    </ExtendedNextLink>
                                </div>
                            )}
                        </div>

                        {isPriceVisible(order.totalPrice.priceWithVat) && (
                            <span className="font-bold">{formatPrice(orderTransport.totalPrice.priceWithVat)}</span>
                        )}
                    </div>
                </OrderDetailRowInfo>
            )}

            {orderPayment && (
                <OrderDetailRowInfo tid={TIDs.order_detail_payment} title={t('Payment')}>
                    <div className="flex w-full justify-between">
                        <CustomerRecordElementWithImage
                            image={orderPayment.payment?.mainImage?.url}
                            imageAlt={getImageAlt(
                                orderPayment.payment?.mainImage?.name,
                                orderPayment.payment?.name || orderPayment.name,
                            )}
                            name={orderPayment.name}
                            tid={TIDs.order_list_transport_and_payment_image}
                        />

                        {isPriceVisible(orderPayment.totalPrice.priceWithVat) && (
                            <span className="font-bold">{formatPrice(orderPayment.totalPrice.priceWithVat)}</span>
                        )}
                    </div>
                </OrderDetailRowInfo>
            )}

            {orderRounding && isPriceVisible(orderRounding.totalPrice.priceWithVat) && (
                <OrderDetailRowInfo title={t('Rounding')}>
                    <span className="block w-full text-right font-bold">
                        {formatPrice(orderRounding.totalPrice.priceWithVat)}
                    </span>
                </OrderDetailRowInfo>
            )}

            <div className="bg-background-more rounded-xl p-5">
                <div data-tid={TIDs.order_detail_items}>
                    {filteredOrderItems.map((orderItem) => (
                        <OrderDetailOrderItem
                            key={orderItem.name}
                            isOrderFromRegisteredCustomer={order.customerUser !== null}
                            orderItem={orderItem}
                            isPriceIncludedInProduct={includedPromotionUuids.has(orderItem.uuid)}
                            orderUrlHash={order.urlHash}
                            orderUuid={order.uuid}
                            productReviewsAllowed={order.productReviewsAllowed}
                            isReviewAvailabilityLoading={isReviewAvailabilityLoading}
                            reviewedProductUuids={reviewedProductUuids}
                            purchasedGiftVouchers={order.purchasedGiftVouchers}
                            isDiscount={
                                orderItem.type === TypeOrderItemTypeEnum.Discount ||
                                orderItem.type === TypeOrderItemTypeEnum.Promotion
                            }
                        />
                    ))}
                </div>

                <div className="font-secondary mt-8 flex flex-col gap-2 text-sm font-semibold">
                    <span className="text-lg">{t('Order summary')}</span>

                    {order.promoCode && (
                        <div
                            className={twJoin(
                                'flex items-center justify-between gap-2',
                                isPriceVisible(order.totalPrice.priceWithVat) &&
                                    isPriceVisible(order.totalPrice.priceWithoutVat) &&
                                    'border-border-less border-b-3 pb-4',
                            )}
                        >
                            {t('Discount coupon')}
                            <Flag type="discount">{order.promoCode}</Flag>
                        </div>
                    )}

                    <OrderDiscountSummary summary={order.discountSummary} />

                    {isPriceVisible(order.totalPrice.priceWithVat) &&
                        isPriceVisible(order.totalPrice.priceWithoutVat) && (
                            <div className="flex items-baseline justify-between gap-2">
                                {t('Total price')}

                                <div className="flex flex-col items-end gap-2">
                                    <strong className="text-price text-lg">
                                        {formatPrice(order.totalPrice.priceWithVat)}
                                    </strong>

                                    <span className="text-price-before text-sm">
                                        {formatPrice(order.totalPrice.priceWithoutVat)} {t('without VAT')}
                                    </span>
                                </div>
                            </div>
                        )}

                    {order.giftVouchers.length > 0 && (
                        <div className="border-border-less flex flex-col gap-2 border-t-1 pt-2">
                            {order.giftVouchers.map((giftVoucher) => (
                                <div
                                    key={giftVoucher.code}
                                    className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-1 sm:flex sm:gap-2"
                                >
                                    <span>{t('Gift voucher')}</span>

                                    <Flag className="col-start-2 row-start-1 justify-self-end" type="discount">
                                        {giftVoucher.code}
                                    </Flag>

                                    {isPriceVisible(giftVoucher.valueWithVat) && (
                                        <span className="text-price-discounted col-start-2 row-start-2 justify-self-end whitespace-nowrap sm:ml-auto">
                                            {`-${formatPrice(giftVoucher.valueWithVat)}`}
                                        </span>
                                    )}
                                </div>
                            ))}

                            {isPriceVisible(order.remainingAmountToPay) && (
                                <div className="border-border-less flex items-baseline justify-between gap-2 border-t-[3px] pt-4">
                                    <span className="text-lg">{t('Remaining to pay')}</span>

                                    <strong className="text-price-default text-lg whitespace-nowrap">
                                        {formatPrice(order.remainingAmountToPay, { explicitZero: true })}
                                    </strong>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {!!order.note && (
                <OrderDetailRowInfo tid={TIDs.order_detail_note} title={t('Note')}>
                    {order.note}
                </OrderDetailRowInfo>
            )}
        </>
    );
};

type OrderDetailRowInfoProps = {
    tid?: string;
    title: string;
    children: ReactNode;
};

const OrderDetailRowInfo: FC<OrderDetailRowInfoProps> = ({ tid, title, children }) => {
    return (
        <CustomerRecordRowInfo className="bg-background-more rounded-xl p-5" tid={tid} title={title}>
            {children}
        </CustomerRecordRowInfo>
    );
};
