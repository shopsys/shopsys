import { act, renderHook } from '@testing-library/react';
import { useActiveArticleHeading } from 'components/Blocks/ArticleAnchorNavigation/useActiveArticleHeading';
import { ARTICLE_INTRODUCTION_ANCHOR_ID } from 'utils/articleHeadingAnchors';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

const VIEWPORT_HEIGHT = 1000;
const PAGE_HEIGHT = 5000;
const HEADING_IDS = ['first', 'second', 'third'];

const setHeadingTops = (headingTops: Record<string, number>) => {
    for (const [headingId, top] of Object.entries(headingTops)) {
        const headingElement = document.getElementById(headingId)!;
        headingElement.getBoundingClientRect = () => ({ top }) as DOMRect;
    }
};

const scrollPageTo = (scrollY: number) => {
    act(() => {
        Object.defineProperty(window, 'scrollY', { configurable: true, value: scrollY });
        window.dispatchEvent(new Event('scroll'));
        vi.runOnlyPendingTimers();
    });
};

describe('useActiveArticleHeading', () => {
    beforeEach(() => {
        vi.useFakeTimers();
        vi.spyOn(window, 'requestAnimationFrame').mockImplementation((callback) =>
            window.setTimeout(() => callback(0), 0),
        );
        vi.spyOn(window, 'cancelAnimationFrame').mockImplementation((animationFrameId) =>
            window.clearTimeout(animationFrameId),
        );
        Object.defineProperty(window, 'innerHeight', { configurable: true, value: VIEWPORT_HEIGHT });
        Object.defineProperty(window, 'scrollY', { configurable: true, value: 0 });
        Object.defineProperty(document.documentElement, 'scrollHeight', { configurable: true, value: PAGE_HEIGHT });

        for (const headingId of HEADING_IDS) {
            const headingElement = document.createElement('h2');
            headingElement.id = headingId;
            document.body.appendChild(headingElement);
        }

        setHeadingTops({ first: 800, second: 1600, third: 2400 });
    });

    afterEach(() => {
        document.body.innerHTML = '';
        vi.restoreAllMocks();
        vi.useRealTimers();
    });

    test('starts on the introduction while no heading has reached the activation line', () => {
        const { result } = renderHook(() => useActiveArticleHeading(HEADING_IDS));

        expect(result.current.activeHeadingId).toBe(ARTICLE_INTRODUCTION_ANCHOR_ID);
    });

    test('activates the last heading that passed the top 30 % of the viewport', () => {
        const { result } = renderHook(() => useActiveArticleHeading(HEADING_IDS));

        setHeadingTops({ first: -400, second: 250, third: 1100 });
        scrollPageTo(1200);

        expect(result.current.activeHeadingId).toBe('second');
    });

    test('activates the last heading at the bottom of the page even below the activation line', () => {
        const { result } = renderHook(() => useActiveArticleHeading(HEADING_IDS));

        setHeadingTops({ first: -1200, second: -500, third: 600 });
        scrollPageTo(PAGE_HEIGHT - VIEWPORT_HEIGHT);

        expect(result.current.activeHeadingId).toBe('third');
    });

    test('keeps a clicked heading active until the smooth scroll it started settles', () => {
        const { result } = renderHook(() => useActiveArticleHeading(HEADING_IDS));

        act(() => result.current.activateHeading('third'));

        setHeadingTops({ first: -100, second: 700, third: 1500 });
        act(() => {
            Object.defineProperty(window, 'scrollY', { configurable: true, value: 900 });
            window.dispatchEvent(new Event('scroll'));
            vi.advanceTimersByTime(100);
        });

        expect(result.current.activeHeadingId).toBe('third');

        act(() => {
            vi.advanceTimersByTime(200);
        });
        scrollPageTo(1000);

        expect(result.current.activeHeadingId).toBe('first');
    });
});
