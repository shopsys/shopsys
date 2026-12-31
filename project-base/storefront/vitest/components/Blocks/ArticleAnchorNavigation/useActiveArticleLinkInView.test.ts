import { renderHook } from '@testing-library/react';
import { useActiveArticleLinkInView } from 'components/Blocks/ArticleAnchorNavigation/useActiveArticleLinkInView';
import { afterEach, describe, expect, test, vi } from 'vitest';

const CONTAINER_TOP = 100;
const CONTAINER_HEIGHT = 400;
const LINK_HEIGHT = 40;

const createRect = (top: number, height: number) => ({ top, height, bottom: top + height }) as DOMRect;

const renderNavigation = (activeLinkTop: number, scrollTop = 0) => {
    const scrollContainer = document.createElement('div');
    const list = document.createElement('ul');
    const activeLink = document.createElement('a');

    activeLink.setAttribute('aria-current', 'location');
    list.append(activeLink);
    scrollContainer.append(list);

    scrollContainer.scrollTop = scrollTop;
    scrollContainer.scrollTo = vi.fn();
    scrollContainer.getBoundingClientRect = () => createRect(CONTAINER_TOP, CONTAINER_HEIGHT);
    activeLink.getBoundingClientRect = () => createRect(activeLinkTop, LINK_HEIGHT);

    renderHook(() =>
        useActiveArticleLinkInView({
            activeHeadingId: 'heading',
            listRef: { current: list },
            scrollContainerRef: { current: scrollContainer },
        }),
    );

    return scrollContainer;
};

describe('useActiveArticleLinkInView', () => {
    afterEach(() => {
        vi.restoreAllMocks();
    });

    test('keeps the navigation in place while the active link is visible', () => {
        const scrollContainer = renderNavigation(300);

        expect(scrollContainer.scrollTo).not.toHaveBeenCalled();
    });

    test.each([
        { position: 'below', activeLinkTop: 700, scrollTop: 0, expectedScrollTop: 420 },
        { position: 'above', activeLinkTop: 20, scrollTop: 500, expectedScrollTop: 240 },
    ])(
        'moves only the navigation when the active link is hidden $position',
        ({ activeLinkTop, scrollTop, expectedScrollTop }) => {
            const scrollWindow = vi.spyOn(window, 'scrollTo').mockImplementation(() => undefined);
            const scrollContainer = renderNavigation(activeLinkTop, scrollTop);

            expect(scrollContainer.scrollTo).toHaveBeenCalledExactlyOnceWith({ top: expectedScrollTop });
            expect(scrollWindow).not.toHaveBeenCalled();
        },
    );
});
