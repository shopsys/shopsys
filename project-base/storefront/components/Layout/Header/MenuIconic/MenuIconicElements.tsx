import { AnimateAppearDiv } from 'components/Basic/Animations/AnimateAppearDiv';
import { ExtendedNextLink } from 'components/Basic/ExtendedNextLink/ExtendedNextLink';
import { AnimatePresence } from 'framer-motion';
import {
    type FocusEventHandler,
    forwardRef,
    type MouseEventHandler,
    type PointerEventHandler,
    TouchEvent as ReactTouchEvent,
} from 'react';
import { PageType } from 'store/slices/createPageLoadingStateSlice';
import { twJoin } from 'tailwind-merge';
import { twMergeCustom } from 'utils/twMerge';
import { useMediaMin } from 'utils/ui/useMediaMin';

export const MenuIconicItem: FC<{ title?: string }> = ({ children, className, title }) => (
    <li className={className} title={title}>
        {children}
    </li>
);

type MenuIconicItemLinkProps = {
    href?: string;
    title?: string;
    name?: string;
    type?: PageType;
    onClick?: MouseEventHandler<HTMLElement>;
    onFocus?: FocusEventHandler<HTMLButtonElement>;
    onPointerEnter?: PointerEventHandler<HTMLButtonElement>;
    onTouchEnd?: (e: ReactTouchEvent<HTMLButtonElement>) => void;
    isActive?: boolean;
    tabIndex?: number;
    ariaLabel?: string;
    ariaExpanded?: boolean;
    ariaControls?: string;
    ariaHaspopup?: 'menu' | 'dialog';
    disabled?: boolean;
};

export const MenuIconicSubItemLink: FC<MenuIconicItemLinkProps> = ({
    children,
    href,
    onClick,
    type,
    tid,
    isActive = false,
    ariaLabel,
    disabled,
}) => {
    const menuIconicSubItemLinkTwClass = twJoin(
        'text-text-default hover:text-text-default flex w-full cursor-pointer items-center gap-5 rounded-md px-3 py-4 text-sm font-semibold no-underline hover:no-underline',
        isActive && 'text-text-accent!',
    );

    if (href) {
        return (
            <ExtendedNextLink
                aria-label={ariaLabel}
                className={menuIconicSubItemLinkTwClass}
                href={href}
                tabIndex={0}
                tid={tid}
                type={type}
                onClick={onClick}
            >
                {children}
            </ExtendedNextLink>
        );
    }

    return (
        <button
            aria-label={ariaLabel}
            className={twJoin(menuIconicSubItemLinkTwClass, 'outline-hidden disabled:cursor-wait')}
            data-tid={tid}
            disabled={disabled}
            aria-busy={disabled || undefined}
            tabIndex={0}
            onClick={onClick}
        >
            {children}
        </button>
    );
};

export const menuIconicItemLinkTwClass =
    'w-10 sm:w-12 lg:w-auto flex flex-col items-center justify-center gap-1 text-xs rounded-sm font-semibold text-header-foreground no-underline transition-colors hover:text-header-hovered hover:no-underline font-secondary';

export const MenuIconicItemLink: FC<MenuIconicItemLinkProps> = forwardRef(
    (
        {
            children,
            className,
            tid,
            href,
            title,
            name,
            type,
            tabIndex,
            onClick,
            onFocus,
            onPointerEnter,
            onTouchEnd,
            ariaLabel,
            ariaExpanded,
            ariaControls,
            ariaHaspopup,
        },
        _,
    ) => {
        if (href) {
            return (
                <ExtendedNextLink
                    aria-controls={ariaControls}
                    aria-expanded={ariaExpanded}
                    aria-haspopup={ariaHaspopup}
                    aria-label={ariaLabel}
                    className={twMergeCustom(menuIconicItemLinkTwClass, className)}
                    href={href}
                    tid={tid}
                    title={title}
                    type={type}
                    onClick={onClick}
                >
                    {children}
                </ExtendedNextLink>
            );
        }

        return (
            <button
                aria-controls={ariaControls}
                aria-expanded={ariaExpanded}
                aria-haspopup={ariaHaspopup}
                aria-label={ariaLabel}
                className={twMergeCustom(menuIconicItemLinkTwClass, className)}
                data-tid={tid}
                name={name}
                tabIndex={tabIndex}
                title={title}
                type="button"
                onClick={onClick}
                onFocus={onFocus}
                onPointerEnter={onPointerEnter}
                onTouchEnd={onTouchEnd}
            >
                {children}
            </button>
        );
    },
);

MenuIconicItemLink.displayName = 'MenuIconicItemLink';

type MenuIconicItemUserAuthenticatedContentListItemProps = {
    isActive?: boolean;
};

export const MenuIconicItemUserAuthenticatedContentListItem: FC<
    MenuIconicItemUserAuthenticatedContentListItemProps
> = ({ children, className, isActive = false }) => (
    <li
        className={twMergeCustom(
            'border-background-default bg-background-more h-14 rounded-xl border',
            'hover:border-border-less hover:bg-background-default',
            isActive && 'border-border-less bg-background-default',
            className,
        )}
    >
        {children}
    </li>
);

type MenuIconicItemUserPopoverProps = {
    id: string;
    isOpen: boolean;
    topClassName?: string;
};

export const MenuIconicItemUserPopover: FC<MenuIconicItemUserPopoverProps> = ({
    id,
    isOpen,
    topClassName = 'top-13.5',
    children,
}) => {
    const isDesktop = useMediaMin('vl');

    if (!isDesktop) {
        return null;
    }

    return (
        <AnimatePresence initial={false}>
            {isOpen && (
                <AnimateAppearDiv
                    id={id}
                    className={twMergeCustom(
                        'z-cart border-border-less bg-background-default pointer-events-auto absolute right-0 max-h-[70dvh] w-89 origin-top-right overflow-y-auto rounded-xl border p-4 shadow-xl',
                        topClassName,
                    )}
                >
                    {children}
                </AnimateAppearDiv>
            )}
        </AnimatePresence>
    );
};
