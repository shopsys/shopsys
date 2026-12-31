import { type ElementType } from 'react';
import { twMergeCustom } from 'utils/twMerge';

export type StatusBadgeVariant = 'error' | 'success' | 'warning' | 'neutral' | 'info';

type StatusBadgeProps = {
    icon?: ElementType;
    variant: StatusBadgeVariant;
};

export const StatusBadge: FC<StatusBadgeProps> = ({ children, className, icon: Icon, variant }) => {
    const variantClasses: Record<StatusBadgeVariant, string> = {
        error: 'bg-status-badge-bg-error text-status-badge-text-error',
        success: 'bg-status-badge-bg-success text-status-badge-text-success',
        warning: 'bg-status-badge-bg-warning text-status-badge-text-warning',
        neutral: 'bg-status-badge-bg-neutral text-text-default',
        info: 'bg-status-badge-bg-info text-status-badge-text-info',
    };

    return (
        <span
            className={twMergeCustom(
                'rounded-detail font-secondary inline-flex w-fit items-center gap-1 px-2 py-1 text-xs font-bold text-nowrap',
                variantClasses[variant],
                className,
            )}
        >
            {Icon && <Icon aria-hidden="true" className="size-3 **:stroke-[2.5]" focusable="false" />}
            {children}
        </span>
    );
};
