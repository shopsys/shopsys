import { Flag } from 'components/Basic/Flag/Flag';
import { TIDs } from 'cypress/tids';
import { TypeListedProductPriceFragment } from 'graphql/requests/products/fragments/ListedProductPriceFragment.generated';
import { TypeProductPriceFragment } from 'graphql/requests/products/fragments/ProductPriceFragment.generated';
import { useFormatPrice } from 'utils/formatting/useFormatPrice';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { isPriceVisible } from 'utils/mappers/price';
import { twMergeCustom } from 'utils/twMerge';

type ProductPriceProps = {
    id?: string;
    productPrice: TypeProductPriceFragment | TypeListedProductPriceFragment;
    isPriceFromVisible?: boolean;
    /** Keeps the price on one line: a discounted product shows only the price after the discount. */
    isPriceBeforeDiscountHidden?: boolean;
    placeholder?: string;
    textPriceSize?: 'base' | 'lg';
};

export const ProductPrice: FC<ProductPriceProps> = ({
    id,
    productPrice,
    isPriceFromVisible,
    isPriceBeforeDiscountHidden = false,
    placeholder,
    textPriceSize = 'lg',
    className,
}) => {
    const { t } = useTranslation();
    const formatPrice = useFormatPrice();
    const isSpecialPrice =
        !!productPrice.percentageDiscount &&
        productPrice.percentageDiscount > 0 &&
        productPrice.percentageDiscount < 100;
    const isPriceBeforeDiscountVisible = !isSpecialPrice || !isPriceBeforeDiscountHidden;

    if (!isPriceVisible(productPrice.priceWithVat)) {
        return placeholder ?? null;
    }

    return (
        <div
            id={id}
            className={twMergeCustom('flex flex-wrap items-center gap-x-2 gap-y-0.5', className)}
            data-tid={TIDs.product_price}
        >
            {isPriceBeforeDiscountVisible && (
                <div
                    className={twMergeCustom(
                        'font-secondary text-price-default text-lg font-bold whitespace-nowrap',
                        textPriceSize === 'base' ? 'text-md' : 'text-lg',
                        isSpecialPrice && 'text-price-before text-sm font-semibold line-through',
                    )}
                >
                    {productPrice.isPriceFrom && isPriceFromVisible && `${t('From')}\u00A0`}
                    {formatPrice(productPrice.basicPrice.priceWithVat)}
                </div>
            )}

            {isSpecialPrice && (
                <>
                    {isPriceBeforeDiscountVisible && <Flag type="discount">-{productPrice.percentageDiscount}%</Flag>}

                    <div
                        className={twMergeCustom(
                            'font-secondary text-price-discounted font-bold whitespace-nowrap',
                            textPriceSize === 'base' ? 'text-md' : 'text-lg',
                        )}
                    >
                        {productPrice.isPriceFrom && isPriceFromVisible && `${t('From')}\u00A0`}
                        {formatPrice(productPrice.priceWithVat)}
                    </div>
                </>
            )}
        </div>
    );
};
