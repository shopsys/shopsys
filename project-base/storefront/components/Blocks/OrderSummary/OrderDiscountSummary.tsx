import { TypeOrderDetailFragment } from 'graphql/requests/orders/fragments/OrderDetailFragment.generated';
import { useFormatPrice } from 'utils/formatting/useFormatPrice';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { isPriceVisible, mapPriceForCalculations } from 'utils/mappers/price';

export const OrderDiscountSummary: FC<{ summary: TypeOrderDetailFragment['discountSummary'] }> = ({ summary }) => {
    const formatPrice = useFormatPrice();
    const { t } = useTranslation();

    if (
        !summary ||
        !isPriceVisible(summary.totalDiscountPrice.priceWithVat) ||
        !isPriceVisible(summary.totalItemsPriceBeforeDiscount.priceWithVat) ||
        mapPriceForCalculations(summary.totalDiscountPrice.priceWithVat) <= 0
    ) {
        return null;
    }

    return (
        <div className="flex flex-col gap-4">
            <div className="border-border-less flex items-center justify-between gap-4 border-t pt-4">
                <span>{t('Price before discount')}</span>
                <span className="whitespace-nowrap">
                    {formatPrice(summary.totalItemsPriceBeforeDiscount.priceWithVat)}
                </span>
            </div>
            <div className="text-price-discounted flex items-center justify-between gap-4">
                <span>{t('Save in total')}</span>
                <span className="whitespace-nowrap">{formatPrice(summary.totalDiscountPrice.priceWithVat)}</span>
            </div>
        </div>
    );
};
