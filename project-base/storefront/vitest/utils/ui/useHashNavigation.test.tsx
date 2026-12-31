import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useRef } from 'react';
import { useHashNavigation } from 'utils/ui/useHashNavigation';
import { beforeEach, describe, expect, test, vi } from 'vitest';

const scrollIntoViewMock = vi.fn();

const HashNavigation = () => {
    const parametersRef = useRef<HTMLElement>(null);
    const reviewsRef = useRef<HTMLElement>(null);
    const { activeSection } = useHashNavigation([
        { id: 'parameters', ref: parametersRef },
        { id: 'reviews', ref: reviewsRef },
    ]);

    return (
        <>
            <a href="#reviews">Reviews</a>
            <section ref={parametersRef} tabIndex={-1}>
                Parameters
            </section>
            <section ref={reviewsRef} tabIndex={-1}>
                <h2 tabIndex={-1}>Reviews</h2>
                <span>Reviews section</span>
                <button type="button">First review action</button>
            </section>
            <output>{activeSection}</output>
        </>
    );
};

describe('useHashNavigation', () => {
    beforeEach(() => {
        window.history.replaceState(null, '', '#parameters');
        window.HTMLElement.prototype.scrollIntoView = scrollIntoViewMock;
    });

    test('keeps the linked section active when navigating through a same-page anchor', () => {
        render(<HashNavigation />);
        scrollIntoViewMock.mockClear();

        const wasClickHandledNatively = fireEvent.click(screen.getByRole('link', { name: 'Reviews' }));

        expect(wasClickHandledNatively).toBe(false);
        expect(window.location.hash).toBe('#reviews');
        expect(screen.getByRole('status')).toHaveTextContent('reviews');
        expect(scrollIntoViewMock).toHaveBeenCalledWith({ behavior: 'smooth' });
        expect(screen.getByRole('heading', { name: 'Reviews' })).toHaveFocus();
    });

    test('moves focus to the linked section after opening a URL with a hash', async () => {
        window.history.replaceState(null, '', '#reviews');

        render(<HashNavigation />);

        await waitFor(() => expect(screen.getByRole('heading', { name: 'Reviews' })).toHaveFocus());

        expect(scrollIntoViewMock).toHaveBeenCalledWith({ block: 'start' });
    });

    test('keeps the history state that Next.js restores the page from when scrolling changes the section', async () => {
        const nextHistoryState = { __N: true, as: '/product', key: 'product-key', url: '/product' };
        window.history.replaceState(nextHistoryState, '', '#parameters');

        render(<HashNavigation />);
        fireEvent.wheel(window);
        fireEvent.scroll(window);

        await waitFor(() => expect(window.location.hash).toBe('#reviews'));

        expect(window.history.state).toEqual(nextHistoryState);
    });
});
