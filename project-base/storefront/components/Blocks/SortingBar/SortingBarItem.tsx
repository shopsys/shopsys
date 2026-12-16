import { CheckmarkIcon } from 'components/Basic/Icon/CheckmarkIcon';
import { AriaRole, MouseEventHandler } from 'react';
import { twMergeCustom } from 'utils/twMerge';

type SortingBarItemProps = {
    isActive: boolean;
    href?: string;
    onClick?: () => void;
    ariaLabel: string;
    role?: AriaRole;
    tid?: string;
};

export const SortingBarItem: FC<SortingBarItemProps> = ({
    children,
    isActive,
    href,
    onClick,
    ariaLabel,
    role = 'option',
    tid,
}) => {
    const isMobileMenuItem = role === 'menuitem';

    const handleOnClick: MouseEventHandler<HTMLAnchorElement> = (e) => {
        e.preventDefault();
        onClick?.();
    };

    return (
        <a
            aria-label={ariaLabel}
            aria-selected={role === 'option' ? isActive : undefined}
            data-tid={tid}
            href={href}
            role={role}
            className={twMergeCustom(
                isMobileMenuItem
                    ? 'font-secondary text-text-default hover:bg-background-more flex min-h-12 w-full items-center justify-between gap-3 rounded-none px-4 py-3 text-left text-sm font-semibold no-underline'
                    : 'vl:relative vl:rounded-t-xl vl:rounded-b-none vl:bg-background-more vl:px-5 vl:py-2.5 vl:text-center font-secondary text-link-default hover:text-link-hovered py-4 text-left text-xs font-bold uppercase underline',
                isActive &&
                    (isMobileMenuItem
                        ? 'bg-background-more'
                        : 'vl:border vl:border-border-less vl:bg-background-default text-text-default vl:after:absolute vl:after:bottom-[-2px] vl:after:left-0 vl:after:h-[2px] vl:after:w-full vl:after:bg-background-default font-semibold no-underline'),
            )}
            onClick={handleOnClick}
        >
            {children}

            {isMobileMenuItem && isActive && <CheckmarkIcon aria-hidden className="size-4 shrink-0" />}
        </a>
    );
};
