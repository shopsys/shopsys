import { AnimateCollapseDiv } from 'components/Basic/Animations/AnimateCollapseDiv';
import { ArrowIcon } from 'components/Basic/Icon/ArrowIcon';
import { Tag } from 'components/Basic/Tag/Tag';
import { AnimatePresence, m } from 'framer-motion';
import { ReactNode } from 'react';
import { twJoin } from 'tailwind-merge';
import { fadeAnimation } from 'utils/animations/animationVariants';
import { twMergeCustom } from 'utils/twMerge';

export const FilterGroupWrapper: FC<{ isStandalone?: boolean }> = ({ children, isStandalone }) => (
    <div className={isStandalone ? '' : 'vl:py-5 py-4'}>{children}</div>
);

export const FilterGroupTitle: FC<{
    isOpen: boolean;
    title: string;
    onClick: () => void;
    isActive: boolean;
    ariaLabel: string;
    contentId: string;
    afterTitle?: ReactNode;
}> = ({ isOpen, title, onClick, isActive, ariaLabel, contentId, afterTitle }) => {
    return (
        <div className="relative flex items-center gap-1 pr-6">
            <button
                aria-controls={contentId}
                aria-expanded={isOpen}
                aria-label={ariaLabel}
                className="h6 rounded-detail hover:text-text-accent flex cursor-pointer items-center gap-2.5 text-left uppercase transition after:absolute after:inset-0"
                tabIndex={0}
                type="button"
                onClick={onClick}
            >
                {title}
                {isActive && <span className="vl:hidden bg-link-default size-2 shrink-0 rounded-full" />}
                <ArrowIcon
                    className={twJoin('absolute right-0 size-5 text-xs transition select-none', isOpen && 'rotate-180')}
                />
            </button>
            {afterTitle}
        </div>
    );
};

export const FilterGroupContent: FC<{ keyName?: string; id?: string; isStandalone?: boolean }> = ({
    children,
    keyName,
    id,
    isStandalone,
}) => (
    <AnimateCollapseDiv className="block!" keyName={keyName}>
        <div
            className={twMergeCustom(
                'vl:pt-2.5 vl:pb-0 flex! flex-col flex-wrap gap-2.5 pt-4 pb-1',
                isStandalone && 'vl:pt-0 gap-4 pt-0',
            )}
            id={id}
        >
            {children}
        </div>
    </AnimateCollapseDiv>
);

export const FilterGroupContentItem: FC<{ isDisabled: boolean }> = ({ children, isDisabled }) => (
    <div className={twJoin('w-full min-w-0', isDisabled && 'opacity-30')}>{children}</div>
);

/**
 * Options behind Show more. The wrapper stays in the DOM while they are collapsed, so the button's `aria-controls`
 * always points at an existing element, and `contents` keeps the options in the group's own layout.
 */
export const FilterGroupHiddenItems: FC<{ id: string; isShown: boolean; keyName: string }> = ({
    children,
    id,
    isShown,
    keyName,
}) => (
    <div className="contents" id={id}>
        <AnimatePresence initial={false}>
            {isShown && (
                <AnimateCollapseDiv className="flex! w-full min-w-0 flex-col gap-2.5" keyName={keyName}>
                    {children}
                </AnimateCollapseDiv>
            )}
        </AnimatePresence>
    </div>
);

const SelectedParametersName: FC = ({ children }) => (
    <p className="font-secondary text-input-placeholder-default text-xs font-semibold">{children}</p>
);

// selected filters only fade in and out: nothing slides, so a removed group or value never moves over its neighbours
const SELECTED_PARAMETERS_FADE_PROPS = {
    animate: 'visible',
    exit: 'hidden',
    initial: 'hidden',
    transition: { duration: 0.15 },
    variants: fadeAnimation,
} as const;

// the name stays outside AnimatePresence, which animates only the keyed values
export const SelectedParametersList: FC<{ keyName?: string; name: string }> = ({ children, keyName, name }) => (
    <m.div key={keyName} className="flex flex-wrap items-center gap-x-2.5 gap-y-2" {...SELECTED_PARAMETERS_FADE_PROPS}>
        <SelectedParametersName>{name}</SelectedParametersName>
        <AnimatePresence initial={false}>{children}</AnimatePresence>
    </m.div>
);

export const SelectedParametersListItem: FC<{ onClick: () => void; ariaLabel: string }> = ({
    children,
    onClick,
    ariaLabel,
}) => (
    <m.span className="flex last-of-type:mr-6" {...SELECTED_PARAMETERS_FADE_PROPS}>
        <Tag
            ariaLabel={ariaLabel}
            className="group rounded-tag border-tag-border-default bg-tag-bg-default text-tag-text-default hover:bg-tag-bg-hovered hover:text-tag-text-hovered border py-1.25"
            onClick={onClick}
        >
            {children}
        </Tag>
    </m.span>
);
