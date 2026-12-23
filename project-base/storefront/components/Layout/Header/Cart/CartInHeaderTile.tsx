import { CartIcon } from 'components/Basic/Icon/CartIcon';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { twMergeCustom } from 'utils/twMerge';
import { CartCount } from './CartCount';

type CartInHeaderTileProps = {
    price?: string;
    count?: number;
    isCompact?: boolean;
    className?: string;
};

/**
 * The tile of the cart in the header, shared by the cart and its skeleton, so the header keeps its layout while the
 * cart loads. Without a price (the cart loads, it is empty or its price is hidden) it says "Cart". The minimal width
 * holds the price of a usual purchase, a larger price widens the tile instead of being cut. The focus background
 * answers the focus of the link around it, a cart with products gets it from its button in `CartInHeader`.
 */
export const CartInHeaderTile: FC<CartInHeaderTileProps> = ({ price, count = 0, isCompact, className }) => {
    const { t } = useTranslation();

    return (
        <span
            className={twMergeCustom(
                'rounded-control bg-header-cart-background text-header-cart-foreground flex min-w-37 items-center justify-center gap-x-3 px-3 text-sm whitespace-nowrap',
                'in-focus-visible:bg-focus-background in-focus-visible:text-text-default',
                isCompact ? 'h-10' : 'h-11',
                className,
            )}
        >
            <span className="relative flex">
                <CartIcon className="size-6" />
                <CartCount count={count} />
            </span>

            <span className={price ? 'font-default font-price tabular-nums' : 'font-secondary font-semibold'}>
                {price ?? t('Cart')}
            </span>
        </span>
    );
};
