import { AnimateCollapseDiv } from 'components/Basic/Animations/AnimateCollapseDiv';
import { ArrowIcon } from 'components/Basic/Icon/ArrowIcon';
import { AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { FooterLink } from 'types/footerArticle';
import { createAriaParameter } from 'utils/accessibility/createAriaParameter';
import { twMergeCustom } from 'utils/twMerge';
import { FooterMenuLinks } from './FooterMenuLinks';

type FooterMenuItemProps = {
    title: string;
    items: FooterLink[];
};

export const FooterMenuItem: FC<FooterMenuItemProps> = ({ items, title }) => {
    const [isExpanded, setIsExpanded] = useState(false);
    const contentId = createAriaParameter('footer-menu', title);

    const toggleExpanded = () => {
        setIsExpanded(!isExpanded);
    };

    return (
        <>
            {/* Desktop layout */}
            <div className="hidden lg:flex lg:flex-1 lg:flex-col lg:gap-6">
                <FooterMenuItemTitle title={title} />

                <ul className="space-y-2 lg:space-y-4">
                    <FooterMenuLinks items={items} />
                </ul>
            </div>

            {/* Mobile accordion layout */}
            <div className="bg-footer-surface rounded-xl px-5 py-4 lg:hidden">
                <button
                    aria-controls={contentId}
                    aria-expanded={isExpanded}
                    className="text-footer-foreground flex w-full cursor-pointer items-center justify-between"
                    tabIndex={0}
                    type="button"
                    onClick={toggleExpanded}
                >
                    <FooterMenuItemTitle title={title} />

                    <ArrowIcon
                        className={twMergeCustom(
                            '0 text-footer-icon size-6 rotate-0 transition-all',
                            isExpanded && 'rotate-180',
                        )}
                    />
                </button>

                <div id={contentId}>
                    <AnimatePresence initial={false}>
                        {isExpanded && (
                            <AnimateCollapseDiv className="block!" keyName={`footer-menu-${title}`}>
                                <ul className="space-y-5 pt-5">
                                    <FooterMenuLinks items={items} />
                                </ul>
                            </AnimateCollapseDiv>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </>
    );
};

const FooterMenuItemTitle: FC<{ title: string }> = ({ title }) => {
    return <span className="font-secondary text-xs font-semibold tracking-wider uppercase">{title}</span>;
};
