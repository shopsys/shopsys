import { type RefObject, useEffect, useRef, useState } from 'react';
import { ARTICLE_INTRODUCTION_ANCHOR_ID } from 'utils/articleHeadingAnchors';

const ACTIVATION_LINE_VIEWPORT_RATIO = 0.3;
const PAGE_BOTTOM_TOLERANCE_PX = 2;
const PROGRAMMATIC_SCROLL_SETTLE_MS = 150;
const HEADING_IDS_SEPARATOR = '\n';

const getHeadingIdAtScrollPosition = (headingIds: string[]): string => {
    const lastHeadingId = headingIds.at(-1);
    const isScrolledToPageBottom =
        window.scrollY > 0 &&
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - PAGE_BOTTOM_TOLERANCE_PX;

    // Short closing sections never reach the activation line, so the bottom of the page activates the last one.
    if (isScrolledToPageBottom && lastHeadingId) {
        return lastHeadingId;
    }

    const activationLine = window.innerHeight * ACTIVATION_LINE_VIEWPORT_RATIO;
    let activeHeadingId = ARTICLE_INTRODUCTION_ANCHOR_ID;

    for (const headingId of headingIds) {
        const headingTop = document.getElementById(headingId)?.getBoundingClientRect().top;

        if (headingTop !== undefined && headingTop <= activationLine) {
            activeHeadingId = headingId;
        }
    }

    return activeHeadingId;
};

const holdActiveHeadingUntilScrollSettles = (programmaticScrollTimeoutRef: RefObject<number | null>) => {
    if (programmaticScrollTimeoutRef.current !== null) {
        window.clearTimeout(programmaticScrollTimeoutRef.current);
    }

    programmaticScrollTimeoutRef.current = window.setTimeout(() => {
        programmaticScrollTimeoutRef.current = null;
    }, PROGRAMMATIC_SCROLL_SETTLE_MS);
};

/**
 * Tracks the article section the reader is in. A heading chosen by a click stays active
 * until the smooth scroll it started settles, so the sections it passes do not flash.
 */
export const useActiveArticleHeading = (headingIds: string[]) => {
    const [activeHeadingId, setActiveHeadingId] = useState(ARTICLE_INTRODUCTION_ANCHOR_ID);
    const programmaticScrollTimeoutRef = useRef<number | null>(null);
    const headingIdsKey = headingIds.join(HEADING_IDS_SEPARATOR);

    useEffect(() => {
        const trackedHeadingIds = headingIdsKey ? headingIdsKey.split(HEADING_IDS_SEPARATOR) : [];
        let animationFrameId: number | null = null;

        const updateActiveHeading = () => {
            animationFrameId = null;
            setActiveHeadingId(getHeadingIdAtScrollPosition(trackedHeadingIds));
        };

        const handleScroll = () => {
            const isProgrammaticScroll = programmaticScrollTimeoutRef.current !== null;

            if (isProgrammaticScroll) {
                holdActiveHeadingUntilScrollSettles(programmaticScrollTimeoutRef);

                return;
            }

            if (animationFrameId === null) {
                animationFrameId = window.requestAnimationFrame(updateActiveHeading);
            }
        };

        updateActiveHeading();
        window.addEventListener('scroll', handleScroll, { passive: true });

        return () => {
            window.removeEventListener('scroll', handleScroll);

            if (animationFrameId !== null) {
                window.cancelAnimationFrame(animationFrameId);
            }
        };
    }, [headingIdsKey]);

    useEffect(
        () => () => {
            if (programmaticScrollTimeoutRef.current !== null) {
                window.clearTimeout(programmaticScrollTimeoutRef.current);
            }
        },
        [],
    );

    const activateHeading = (headingId: string) => {
        setActiveHeadingId(headingId);
        holdActiveHeadingUntilScrollSettles(programmaticScrollTimeoutRef);
    };

    return { activeHeadingId, activateHeading };
};
