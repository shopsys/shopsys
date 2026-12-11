import { CartIcon } from 'components/Basic/Icon/CartIcon';
import { twMergeCustom } from 'utils/twMerge';
import { CartCount } from './CartCount';

type CartInHeaderTileProps = {
    label: string;
    count?: number;
    isCompact?: boolean;
    className?: string;
};

/**
 * The tile of the cart in the header, shared by the cart and its skeleton, so the header keeps its layout while the
 * cart loads. The minimal width holds the price of a usual purchase, a larger price widens the tile instead of being
 * cut. The focus background answers the focus of any parent, which is the cart link or the cart button around it.
 */
export const CartInHeaderTile: FC<CartInHeaderTileProps> = ({ label, count = 0, isCompact, className }) => (
    <span
        className={twMergeCustom(
            'flex min-w-37 items-center justify-center gap-x-3 whitespace-nowrap rounded-control bg-header-cart-background px-3 font-secondary font-semibold text-header-cart-foreground text-sm',
            'in-focus-visible:bg-focus-background in-focus-visible:text-text-default',
            isCompact ? 'h-10' : 'h-11',
            className,
        )}
    >
        <span className="relative flex">
            <CartIcon className="size-6" />
            <CartCount count={count} />
        </span>

        <span>{label}</span>
    </span>
);
