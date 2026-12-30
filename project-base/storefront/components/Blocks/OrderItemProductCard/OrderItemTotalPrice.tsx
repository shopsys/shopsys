import { useFormatPrice } from 'utils/formatting/useFormatPrice';
import { isPriceVisible, mapPriceForCalculations } from 'utils/mappers/price';

type OrderItemTotalPriceProps = {
    totalPrice: string;
    totalPriceBeforeDiscount?: string;
};

export const OrderItemTotalPrice: FC<OrderItemTotalPriceProps> = ({ totalPrice, totalPriceBeforeDiscount }) => {
    const formatPrice = useFormatPrice();

    if (!isPriceVisible(totalPrice)) {
        return null;
    }

    const hasDiscount =
        !!totalPriceBeforeDiscount &&
        isPriceVisible(totalPriceBeforeDiscount) &&
        mapPriceForCalculations(totalPriceBeforeDiscount) > mapPriceForCalculations(totalPrice);

    if (hasDiscount) {
        return (
            <span className="ml-auto flex flex-col text-right">
                <del className="text-price-before text-xs font-semibold whitespace-nowrap">
                    {formatPrice(totalPriceBeforeDiscount)}
                </del>
                <strong className="text-price-discounted whitespace-nowrap">{formatPrice(totalPrice)}</strong>
            </span>
        );
    }

    return <span className="text-price-default ml-auto font-bold whitespace-nowrap">{formatPrice(totalPrice)}</span>;
};
