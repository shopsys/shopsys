import { ElementType, ReactNode } from 'react';
import { twJoin } from 'tailwind-merge';
import { twMergeCustom } from 'utils/twMerge';

type EmptyStateProps = {
    icon: ElementType;
    title: ReactNode;
    description?: ReactNode;
    size?: 'default' | 'compact';
};

/**
 * Says that a list or an area has nothing to show yet: the icon of the missing content in a circle, the title,
 * an optional description and an optional action (children) on a grey card.
 * The default size is centered and fills an area of a page (the orders, the search results); the compact size is
 * one row for a section of a page, a form or a popup whose heading already holds the action (the delivery addresses
 * in the profile), so the action stays in place when the first record appears.
 * The title is text, not a heading, because it describes the content of the section it sits in.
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
    const isCompact = size === 'compact';

    return (
        <div
            className={twMergeCustom(
                'flex rounded-card bg-background-more',
                isCompact ? 'items-center gap-4 p-4' : 'flex-col items-center gap-3 px-6 py-10 text-center',
                className,
            )}
            data-tid={tid}
        >
            <span
                className={twJoin(
                    'flex shrink-0 items-center justify-center rounded-full bg-background-default text-icon-default',
                    isCompact ? 'size-11' : 'size-12',
                )}
            >
                <Icon aria-hidden="true" className={isCompact ? 'size-5' : 'size-6'} focusable="false" />
            </span>

            <div className={twJoin('flex min-w-0 flex-col gap-0.5', isCompact && 'flex-1')}>
                <p className="font-semibold">{title}</p>

                {description && (
                    <p className={twJoin('text-sm text-text-less', isCompact ? 'text-pretty' : 'text-balance')}>
                        {description}
                    </p>
                )}
            </div>

            {children}
        </div>
    );
};
