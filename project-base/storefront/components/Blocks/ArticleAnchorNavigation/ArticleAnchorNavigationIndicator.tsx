import { ACTIVE_ARTICLE_LINK_SELECTOR } from 'components/Blocks/ArticleAnchorNavigation/articleAnchorNavigationConstants';
import { type RefObject, useEffect, useState } from 'react';
import { twJoin } from 'tailwind-merge';

type ArticleAnchorNavigationIndicatorProps = {
    listRef: RefObject<HTMLElement | null>;
    // changes whenever another section becomes active, so the indicator moves to it
    activeHeadingId: string;
};

type IndicatorPosition = {
    top: number;
    height: number;
};

/**
 * The thick part of the navigation rail next to the active section. It slides to a newly active link instead of
 * jumping. Render it inside the list, which needs `relative`; the active link is the one with `aria-current`.
 */
export const ArticleAnchorNavigationIndicator: FC<ArticleAnchorNavigationIndicatorProps> = ({
    listRef,
    activeHeadingId,
}) => {
    const [position, setPosition] = useState<IndicatorPosition | null>(null);
    const [canAnimate, setCanAnimate] = useState(false);

    useEffect(() => {
        const list = listRef.current;

        if (!list) {
            return undefined;
        }

        const measureActiveLink = () => {
            const activeLink = list.querySelector<HTMLElement>(ACTIVE_ARTICLE_LINK_SELECTOR);

            // a list hidden at this breakpoint has no size: the line appears in place once it is shown
            if (!activeLink || activeLink.offsetHeight === 0) {
                setPosition(null);
                setCanAnimate(false);

                return;
            }

            setPosition({ top: activeLink.offsetTop, height: activeLink.offsetHeight });
        };

        measureActiveLink();

        if (typeof ResizeObserver === 'undefined') {
            return undefined;
        }

        // a title that wraps differently (a late web font, a narrower sidebar) moves or resizes the active link
        const resizeObserver = new ResizeObserver(measureActiveLink);
        resizeObserver.observe(list);

        return () => resizeObserver.disconnect();
    }, [listRef, activeHeadingId]);

    // the first position is placed without a transition, so the line does not slide in from the top of the list
    useEffect(() => {
        if (!position || canAnimate) {
            return undefined;
        }

        const animationFrameId = window.requestAnimationFrame(() => setCanAnimate(true));

        return () => window.cancelAnimationFrame(animationFrameId);
    }, [position, canAnimate]);

    if (!position) {
        return null;
    }

    return (
        <span
            aria-hidden="true"
            className={twJoin(
                'bg-link-default pointer-events-none absolute top-0 left-0 w-0.75 rounded-full',
                // height is animated instead of scaled, because a scaled line would squash its rounded ends
                canAnimate && 'transition-[transform,height] duration-300 ease-out motion-reduce:transition-none',
            )}
            style={{ height: position.height, transform: `translateY(${position.top}px)` }}
        />
    );
};
