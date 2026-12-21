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

    if (
        totalPriceBeforeDiscount &&
        isPriceVisible(totalPriceBeforeDiscount) &&
        mapPriceForCalculations(totalPriceBeforeDiscount) > mapPriceForCalculations(totalPrice)
    ) {
        return (
            <span className="ml-auto flex flex-col text-right">
                <del className="text-price-before text-xs whitespace-nowrap">
                    {formatPrice(totalPriceBeforeDiscount)}
                </del>
                <strong className="text-price-discounted whitespace-nowrap">{formatPrice(totalPrice)}</strong>
            </span>
        );
    }

    return <span className="ml-auto font-bold whitespace-nowrap">{formatPrice(totalPrice)}</span>;
};
