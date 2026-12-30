import { fireEvent, render, screen } from '@testing-library/react';
import { ArticleAnchorNavigation } from 'components/Blocks/ArticleAnchorNavigation/ArticleAnchorNavigation';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

vi.mock('utils/i18n/useTranslationWrapper', () => ({
    default: () => ({
        t: (key: string) => key,
    }),
}));

const NEXT_HISTORY_STATE = { __N: true, as: '/article', key: 'article-key', options: {}, url: '/article' };
const HEADINGS = [{ id: 'first', title: 'First section' }];

describe('ArticleAnchorNavigation browser history', () => {
    beforeEach(() => {
        window.history.replaceState(NEXT_HISTORY_STATE, '', '/article?page=2');
        window.scrollTo = vi.fn();
        Element.prototype.scrollIntoView = vi.fn();
    });

    afterEach(() => {
        Object.defineProperty(window, 'scrollY', { configurable: true, value: 0 });
        window.history.replaceState(null, '', '/');
    });

    const renderNavigation = () =>
        render(
            <>
                <ArticleAnchorNavigation headings={HEADINGS} scrollContainerRef={{ current: null }} />
                <h2 id="first">First section</h2>
            </>,
        );

    test('keeps the Next.js history state after a click on a section', () => {
        renderNavigation();

        fireEvent.click(screen.getByRole('link', { name: 'First section' }));

        expect(window.location.hash).toBe('#first');
        expect(window.history.state).toEqual(NEXT_HISTORY_STATE);
    });

    test('keeps the Next.js history state after a click on back to top', () => {
        window.history.replaceState(NEXT_HISTORY_STATE, '', '/article?page=2#first');
        Object.defineProperty(window, 'scrollY', { configurable: true, value: 500 });
        renderNavigation();

        fireEvent.click(screen.getByRole('button', { name: 'Back to top' }));

        expect(`${window.location.pathname}${window.location.search}${window.location.hash}`).toBe('/article?page=2');
        expect(window.history.state).toEqual(NEXT_HISTORY_STATE);
    });
});
