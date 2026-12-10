import { ElementType, ReactNode } from 'react';
import { twJoin } from 'tailwind-merge';
import { twMergeCustom } from 'utils/twMerge';

type EmptyStateSize = 'page' | 'default' | 'compact';

type EmptyStateProps = {
    title: ReactNode;
    description?: ReactNode;
    /** Optional only for the compact size, the page and default sizes always show the icon of the missing content. */
    icon?: ElementType;
    size?: EmptyStateSize;
};

const iconCircleClassNames: Record<EmptyStateSize, string> = {
    page: 'size-14 bg-background-more',
    default: 'size-12 bg-background-more',
    compact: 'size-11 bg-background-default',
};

const iconClassNames: Record<EmptyStateSize, string> = {
    page: 'size-7',
    default: 'size-6',
    compact: 'size-5',
};

/**
 * Says that a page, a list or an area has nothing to show yet: the icon of the missing content in a grey circle,
 * the title, an optional description and an optional next step (children).
 *
 * - page: the whole page is empty (the cart, the wishlist, the search, the error pages). The title is the h1 of the
 *   page and the next step is a primary button or a search field, with an optional line of help under it.
 * - default: an area of a page is empty (the orders, a product list, the reviews). The title is text, not a heading,
 *   because it describes the content of the section it sits in.
 * - compact: one grey row for a section of a page, a form or a popup whose heading already holds the action (the
 *   delivery addresses in the profile), so the action stays in place when the first record appears.
 *
 * The page and default sizes sit on the page without a card. Their button is primary when the empty state is the main
 * content of the page and outline when the page has its primary action elsewhere (the reviews next to Add to cart).
 */
export const EmptyState: FC<EmptyStateProps> = ({
    icon: Icon,
    title,
    description,
    size = 'default',
    children,
    className,
    tid,
}) => {
    const isPage = size === 'page';
    const isCompact = size === 'compact';
    const TitleTag = isPage ? 'h1' : 'p';

    return (
        <div
            data-tid={tid}
            className={twMergeCustom(
                'flex',
                isPage && 'mx-auto w-full max-w-140 flex-col items-center gap-3 py-8 text-center lg:py-12',
                size === 'default' && 'flex-col items-center gap-3 px-6 py-8 text-center',
                isCompact && 'rounded-card bg-background-more items-center gap-4 p-4',
                className,
            )}
        >
            {Icon && (
                <span
                    className={twJoin(
                        'text-icon-default flex shrink-0 items-center justify-center rounded-full',
                        iconCircleClassNames[size],
                        isPage && 'mb-1',
                    )}
                >
                    <Icon aria-hidden="true" className={iconClassNames[size]} focusable="false" />
                </span>
            )}

            <div className={twJoin('flex min-w-0 flex-col', isPage ? 'gap-3' : 'gap-0.5', isCompact && 'flex-1')}>
                <TitleTag className={twJoin(!isPage && 'font-semibold')}>{title}</TitleTag>

                {description && (
                    <p
                        className={twJoin(
                            'text-text-less',
                            !isPage && 'text-sm',
                            isCompact ? 'text-pretty' : 'text-balance',
                        )}
                    >
                        {description}
                    </p>
                )}
            </div>

            {isCompact && children}

            {/* On a phone the next step spans the width, from the medium breakpoint it is centered under the text. */}
            {children && !isCompact && (
                <div
                    className={twJoin(
                        'flex w-full flex-col items-stretch gap-3 md:items-center',
                        isPage ? 'mt-2' : 'mt-1',
                    )}
                >
                    {children}
                </div>
            )}
        </div>
    );
};
