import { Flag } from 'components/Basic/Flag/Flag';
import { TypePriceFragment } from 'graphql/requests/prices/fragments/PriceFragment.generated';
import { twJoin } from 'tailwind-merge';
import { AppliedGiftVoucherType } from 'types/cart';
import { useFormatPrice } from 'utils/formatting/useFormatPrice';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { isPriceVisible, mapPriceForCalculations } from 'utils/mappers/price';

type OrderConfirmationSummaryProps = {
    promoCode?: string | null;
    payment: {
        name: string | undefined;
        price: string | undefined;
    };
    transport: {
        name: string | undefined;
        price: string | undefined;
    };
    totalPrice: TypePriceFragment;
    roundingPrice?: TypePriceFragment | null;
    totalItemsPriceBeforeDiscount?: TypePriceFragment | null;
    totalDiscountPrice?: TypePriceFragment | null;
    giftVouchers?: AppliedGiftVoucherType[];
    remainingAmountToPay?: string;
};

export const OrderConfirmationSummary: FC<OrderConfirmationSummaryProps> = ({
    promoCode,
    payment,
    transport,
    totalPrice,
    roundingPrice,
    totalItemsPriceBeforeDiscount,
    totalDiscountPrice,
    giftVouchers,
    remainingAmountToPay,
}) => {
    const formatPrice = useFormatPrice();
    const { t } = useTranslation();

    const hasTotalDiscounts =
        totalDiscountPrice &&
        isPriceVisible(totalDiscountPrice.priceWithVat) &&
        mapPriceForCalculations(totalDiscountPrice.priceWithVat) > 0;

    return (
        <div className="rounded-surface bg-background-more flex flex-col gap-4 p-8 text-sm tabular-nums">
            <div className="flex items-center justify-between gap-4">
                {t('Transport')}
                {transport.name ? (
                    <>&nbsp;- {transport.name}</>
                ) : (
                    <span className="text-text-less">{t('Choose transport')}</span>
                )}
                {transport.price && isPriceVisible(transport.price) && <span>{formatPrice(transport.price)}</span>}
            </div>

            {transport.name && (
                <div className="flex items-center justify-between gap-4">
                    {t('Payment')}
                    {payment.name ? (
                        <>&nbsp;- {payment.name}</>
                    ) : (
                        <span className="text-text-less">{t('Choose payment')}</span>
                    )}
                    {payment.price && isPriceVisible(payment.price) && <span>{formatPrice(payment.price)}</span>}
                </div>
            )}

            {roundingPrice && isPriceVisible(roundingPrice.priceWithVat) && (
                <div className="flex items-center justify-between gap-4">
                    {t('Rounding')}
                    <span>{formatPrice(roundingPrice.priceWithVat)}</span>
                </div>
            )}

            {promoCode && (
                <div className={twJoin('flex items-center justify-between gap-4')}>
                    {t('Discount coupon')}
                    <Flag type="discount">{promoCode}</Flag>
                </div>
            )}

            {hasTotalDiscounts && (
                <div className="flex flex-col gap-4">
                    {totalItemsPriceBeforeDiscount && isPriceVisible(totalItemsPriceBeforeDiscount.priceWithVat) && (
                        <div className="border-border-less flex items-center justify-between gap-4 border-t pt-4">
                            <span>{t('Price before discount')}</span>

                            <span className="whitespace-nowrap">
                                {formatPrice(totalItemsPriceBeforeDiscount.priceWithVat)}
                            </span>
                        </div>
                    )}

                    <div className="border-border-less flex items-center justify-between gap-4">
                        <span className="text-price-discounted">{t('Save in total')}</span>

                        <span className="text-price-discounted whitespace-nowrap">
                            {formatPrice(totalDiscountPrice.priceWithVat)}
                        </span>
                    </div>
                </div>
            )}

            {isPriceVisible(totalPrice.priceWithVat) && isPriceVisible(totalPrice.priceWithoutVat) && (
                <div className="border-border-less flex items-center justify-between gap-4 border-t-3 pt-4">
                    <span className="font-semibold">{t('Total')}</span>
                    <div className="flex flex-col items-end gap-2">
                        <span className="font-price text-price-default text-lg">
                            {formatPrice(totalPrice.priceWithVat)}
                        </span>
                        <span className="text-text-less text-sm font-semibold tracking-wide whitespace-nowrap">
                            {formatPrice(totalPrice.priceWithoutVat)} {t('without VAT')}
                        </span>
                    </div>
                </div>
            )}

            {!!giftVouchers?.length && (
                <div className="flex flex-col gap-4">
                    {giftVouchers.map((giftVoucher) => (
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

                    {remainingAmountToPay !== undefined && isPriceVisible(remainingAmountToPay) && (
                        <div className="border-border-less flex items-baseline justify-between gap-4 border-t-[3px] pt-4">
                            <span className="text-lg font-semibold">{t('Remaining to pay')}</span>

                            <span className="font-price text-price-default text-lg whitespace-nowrap">
                                {formatPrice(remainingAmountToPay, { explicitZero: true })}
                            </span>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};
