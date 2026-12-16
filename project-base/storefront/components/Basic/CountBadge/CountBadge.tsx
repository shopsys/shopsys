import { HTMLAttributes } from 'react';
import { twMergeCustom } from 'utils/twMerge';

export const CountBadge: FC<HTMLAttributes<HTMLSpanElement>> = ({ children, className, ...props }) => (
    <span
        className={twMergeCustom(
            'font-secondary flex h-5 min-w-5 items-center justify-center rounded-full px-0.5 pt-0.5 text-xs leading-normal font-bold',
            className,
        )}
        {...props}
    >
        {children}
    </span>
);
