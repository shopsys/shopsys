import { ACTIVE_ARTICLE_LINK_SELECTOR } from 'components/Blocks/ArticleAnchorNavigation/articleAnchorNavigationConstants';
import { type RefObject, useEffect } from 'react';

type UseActiveArticleLinkInViewProps = {
    activeHeadingId: string;
    listRef: RefObject<HTMLElement | null>;
    scrollContainerRef: RefObject<HTMLElement | null>;
};

/**
 * Scrolls a long navigation inside its own container, so the link of the section the reader is in stays visible.
 * `scrollIntoView` is not used, because it would move the page under the reader as well.
 */
export const useActiveArticleLinkInView = ({
    activeHeadingId,
    listRef,
    scrollContainerRef,
}: UseActiveArticleLinkInViewProps) => {
    useEffect(() => {
        const scrollContainer = scrollContainerRef.current;
        const activeLink = listRef.current?.querySelector(ACTIVE_ARTICLE_LINK_SELECTOR);

        if (!scrollContainer || !activeLink) {
            return;
        }

        const containerRect = scrollContainer.getBoundingClientRect();
        const linkRect = activeLink.getBoundingClientRect();
        const isLinkVisible = linkRect.top >= containerRect.top && linkRect.bottom <= containerRect.bottom;

        if (isLinkVisible) {
            return;
        }

        // the link lands in the middle, so the next few sections do not move the navigation again
        const linkOffsetFromMiddle =
            linkRect.top + linkRect.height / 2 - (containerRect.top + containerRect.height / 2);

        scrollContainer.scrollTo({ top: scrollContainer.scrollTop + linkOffsetFromMiddle });
    }, [activeHeadingId, listRef, scrollContainerRef]);
};
