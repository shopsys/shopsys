import { HTMLAttributes } from 'react';
import { twMergeCustom } from 'utils/twMerge';

export type CountBadgeVariant = 'default' | 'saved' | 'accent' | 'tag';

type CountBadgeProps = Omit<HTMLAttributes<HTMLSpanElement>, 'children'> & {
    count: number;
    /**
     * default: the things of the customer, such as the cart or the active filters
     * saved: the products the customer saved to a list, such as the wishlist or the comparison, in the red of a saved product
     * accent: a number that describes the item it sits on, such as the quantity of a product or the stores of a map cluster
     * tag: the records under a tag; set isActive on the badge of the current tag
     */
    variant?: CountBadgeVariant;
    isActive?: boolean;
};

/**
 * A count on an icon, an image or a tag. It renders nothing for zero, except in a tag, where zero is a real count of
 * the records under it. The placement sets only the position with the class name.
 */
export const CountBadge: FC<CountBadgeProps> = ({ className, count, isActive, variant = 'default', ...props }) => {
    if (count === 0 && variant !== 'tag') {
        return null;
    }

    const variantClasses: Record<CountBadgeVariant, string> = {
        default: 'bg-count-badge-bg text-count-badge-text',
        saved: 'bg-count-badge-bg-saved text-count-badge-text-saved',
        accent: 'bg-count-badge-bg-accent text-count-badge-text-accent',
        tag: isActive ? 'bg-background-default text-text-accent' : 'bg-fill-accent-less text-text-accent',
    };

    return (
        <span
            className={twMergeCustom(
                'font-secondary flex h-5 min-w-5 items-center justify-center rounded-full px-0.5 pt-0.5 text-xs leading-normal font-bold',
                variantClasses[variant],
                className,
            )}
            {...props}
        >
            {count}
        </span>
    );
};
