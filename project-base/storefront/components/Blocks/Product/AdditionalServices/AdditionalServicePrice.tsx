import { useFormatPrice } from 'utils/formatting/useFormatPrice';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { isPriceVisible, mapPriceForCalculations } from 'utils/mappers/price';
import { twMergeCustom } from 'utils/twMerge';

type AdditionalServiceAddOnPriceProps = {
    isHighlighted?: boolean;
    priceWithVat: string;
    quantity?: number;
    showAddSign?: boolean;
    showUnit: boolean;
    unitName: string;
};

export const AdditionalServiceAddOnPrice: FC<AdditionalServiceAddOnPriceProps> = ({
    isHighlighted,
    priceWithVat,
    quantity,
    showAddSign = true,
    showUnit,
    unitName,
}) => {
    const formatPrice = useFormatPrice();

    if (!isPriceVisible(priceWithVat)) {
        return null;
    }

    const displayedPrice = quantity === undefined ? priceWithVat : mapPriceForCalculations(priceWithVat) * quantity;

    return (
        <span className="font-secondary inline-flex items-baseline gap-1 text-sm whitespace-nowrap">
            <span className={twMergeCustom('text-text-default font-semibold', isHighlighted && 'text-price-default')}>
                {showAddSign && '+ '}
                {formatPrice(displayedPrice)}
            </span>
            {showUnit && <span className="text-text-less text-sm">/ {unitName}</span>}
        </span>
    );
};

type AdditionalServiceCartPriceProps = {
    priceWithVat: string;
    quantity: number;
    unitName: string;
};

export const AdditionalServiceCartPrice: FC<AdditionalServiceCartPriceProps> = ({
    priceWithVat,
    quantity,
    unitName,
}) => {
    const formatPrice = useFormatPrice();

    if (!isPriceVisible(priceWithVat)) {
        return null;
    }

    const displayedPrice = mapPriceForCalculations(priceWithVat) * quantity;

    return (
        <>
            <span className="vl:hidden font-secondary flex w-full items-baseline justify-between whitespace-nowrap md:w-auto md:flex-col md:items-end">
                <span className="inline-flex items-baseline gap-1 text-sm">
                    <span className="text-text-default font-semibold">
                        {quantity} × {formatPrice(priceWithVat)}
                    </span>
                    <span className="text-text-less">/ {unitName}</span>
                </span>
                <span className="text-price-default ml-auto text-sm font-semibold md:ml-0">
                    {formatPrice(displayedPrice)}
                </span>
            </span>

            <span className="vl:col-start-2 vl:block hidden min-w-35 text-center">{quantity}</span>

            <span className="vl:col-start-3 vl:block font-secondary hidden whitespace-nowrap">
                <span className="font-semibold">{formatPrice(priceWithVat)}</span>
                <span className="text-text-less text-sm">&nbsp;/&nbsp;{unitName}</span>
            </span>

            <span className="vl:col-start-4 vl:flex hidden items-center justify-end">
                <span className="font-secondary text-price-default text-right font-bold whitespace-nowrap">
                    {formatPrice(displayedPrice)}
                </span>
            </span>
        </>
    );
};

type AdditionalServiceAccessiblePriceProps = {
    id: string;
    isSelectedInCart: boolean;
    isTotalPriceShown: boolean;
    priceWithVat: string;
    quantity?: number;
    showUnit: boolean;
    unitName: string;
};

export const AdditionalServiceAccessiblePrice: FC<AdditionalServiceAccessiblePriceProps> = ({
    id,
    isSelectedInCart,
    isTotalPriceShown,
    priceWithVat,
    quantity,
    showUnit,
    unitName,
}) => {
    const formatPrice = useFormatPrice();
    const { t } = useTranslation();

    if (!isPriceVisible(priceWithVat)) {
        return null;
    }

    const totalPrice = quantity === undefined ? priceWithVat : mapPriceForCalculations(priceWithVat) * quantity;
    const displayedPrice = isTotalPriceShown ? totalPrice : priceWithVat;
    const unitPrice = showUnit ? ` / ${unitName}` : '';
    const priceDescription = isSelectedInCart
        ? `${quantity} × ${formatPrice(priceWithVat)} / ${unitName}, ${formatPrice(totalPrice)}`
        : `${formatPrice(displayedPrice)}${unitPrice}`;

    return (
        <span className="sr-only" id={id}>
            {t('Price')}: {priceDescription}
        </span>
    );
};
