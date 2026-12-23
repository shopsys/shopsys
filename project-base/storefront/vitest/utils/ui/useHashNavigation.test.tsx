import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { useRef } from 'react';
import { useHashNavigation } from 'utils/ui/useHashNavigation';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

const scrollIntoViewMock = vi.fn();
const bodyObserverCallbacks = new Set<() => void>();
const changePageHeight = () => bodyObserverCallbacks.forEach((callback) => callback());

class ResizeObserverMock {
    constructor(private readonly callback: () => void) {}

    observe(element: Element) {
        if (element === document.body) {
            bodyObserverCallbacks.add(this.callback);
        }
    }

    disconnect() {
        bodyObserverCallbacks.delete(this.callback);
    }
}

const HashNavigation = () => {
    const parametersRef = useRef<HTMLElement>(null);
    const reviewsRef = useRef<HTMLElement>(null);
    const { activeSection } = useHashNavigation([
        { id: 'parameters', ref: parametersRef },
        { id: 'reviews', ref: reviewsRef },
    ]);

    return (
        <>
            <a href="#parameters">Parameters</a>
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
        scrollIntoViewMock.mockClear();
        vi.stubGlobal('ResizeObserver', ResizeObserverMock);
    });

    afterEach(() => {
        vi.unstubAllGlobals();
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

    describe('section moved by content loaded above it', () => {
        const getReviews = () => screen.getByText('Reviews section').parentElement as HTMLElement;

        const mockReviewsPosition = (top: number) =>
            vi.spyOn(getReviews(), 'getBoundingClientRect').mockReturnValue({ top } as DOMRect);

        const moveReviewsTo = (top: number) => {
            mockReviewsPosition(top);
            changePageHeight();
        };

        const goToReviews = () => {
            const view = render(<HashNavigation />);

            fireEvent.click(screen.getByRole('link', { name: 'Reviews' }));
            scrollIntoViewMock.mockClear();

            return view;
        };

        test('scrolls to its new position once', () => {
            goToReviews();

            moveReviewsTo(800);
            changePageHeight();

            expect(scrollIntoViewMock).toHaveBeenCalledExactlyOnceWith({ behavior: 'smooth' });
            expect(scrollIntoViewMock.mock.contexts[0]).toBe(getReviews());
        });

        test('scrolls to its new position after opening a URL with a hash', async () => {
            window.history.replaceState(null, '', '#reviews');
            render(<HashNavigation />);
            await waitFor(() => expect(scrollIntoViewMock).toHaveBeenCalled());
            scrollIntoViewMock.mockClear();

            moveReviewsTo(800);

            expect(scrollIntoViewMock).toHaveBeenCalledExactlyOnceWith({ block: 'start' });
        });

        test('does not scroll when the page changed below the section', () => {
            goToReviews();

            vi.stubGlobal('scrollY', 400);
            moveReviewsTo(-400);

            expect(scrollIntoViewMock).not.toHaveBeenCalled();
        });

        test.each(['wheel', 'touchmove', 'keydown', 'pointerdown'])('does not scroll after %s', (eventName) => {
            goToReviews();

            fireEvent(window, new Event(eventName));
            moveReviewsTo(800);

            expect(scrollIntoViewMock).not.toHaveBeenCalled();
        });

        test('does not scroll after choosing another section', () => {
            goToReviews();
            fireEvent.click(screen.getByRole('link', { name: 'Parameters' }));
            scrollIntoViewMock.mockClear();

            moveReviewsTo(800);

            expect(scrollIntoViewMock).not.toHaveBeenCalled();
        });

        test('does not scroll after leaving the page', () => {
            const { unmount } = goToReviews();

            mockReviewsPosition(800);
            unmount();
            changePageHeight();

            expect(scrollIntoViewMock).not.toHaveBeenCalled();
        });
    });
});
