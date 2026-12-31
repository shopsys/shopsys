import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { ProductDetailSectionNavigation } from 'components/Pages/ProductDetail/ProductDetailSections/ProductDetailSectionNavigation';
import type { TypeMainVariantDetailFragment } from 'graphql/requests/products/fragments/MainVariantDetailFragment.generated';
import type { TypeProductDetailFragment } from 'graphql/requests/products/fragments/ProductDetailFragment.generated';
import { createRef, type ReactNode, type Ref } from 'react';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

let boundaryTop = 1_000;
let purchaseActionTop = 0;
let otherElementTop = -1;
let isDesktop = false;

const PURCHASE_ACTION_HEIGHT = 56;
const FLOATING_ACTION_HEIGHT = 62;
const regularProduct = { __typename: 'RegularProduct' } as TypeProductDetailFragment;
const mainVariant = { __typename: 'MainVariant' } as TypeMainVariantDetailFragment;

const getTestElementTop = (element: HTMLElement) => {
    if (element.dataset.testid === 'sticky-boundary') {
        return boundaryTop;
    }

    if (element.dataset.testid === 'purchase-action') {
        return purchaseActionTop;
    }

    return otherElementTop;
};

vi.mock('components/Basic/HorizontalScrollHint/HorizontalScrollHint', () => ({
    HorizontalScrollHint: ({
        render: renderContent,
    }: {
        render: (ref: React.RefObject<HTMLDivElement | null>) => ReactNode;
    }) => renderContent(createRef()),
}));

vi.mock('components/Basic/Tag/Tag', () => ({
    Tag: ({ children, onClick }: { children: ReactNode; onClick: () => void }) => (
        <button type="button" onClick={onClick}>
            {children}
        </button>
    ),
}));

vi.mock('components/Layout/Webline/Webline', () => ({
    Webline: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));

vi.mock('utils/ui/useMediaMin', () => ({
    useMediaMin: () => isDesktop,
}));

vi.mock('components/Pages/ProductDetail/ProductDetailSections/ProductDetailStickyAction', () => ({
    ProductDetailStickyAction: ({ isVisible, ref }: { isVisible: boolean; ref?: Ref<HTMLDivElement> }) => (
        <div data-testid="sticky-action" data-visible={isVisible} ref={ref} />
    ),
}));

describe('ProductDetailSectionNavigation', () => {
    beforeEach(() => {
        boundaryTop = 1_000;
        purchaseActionTop = 0;
        otherElementTop = -1;
        isDesktop = false;
        vi.spyOn(window, 'requestAnimationFrame').mockImplementation((callback) =>
            window.setTimeout(() => callback(0), 0),
        );
        vi.spyOn(window, 'cancelAnimationFrame').mockImplementation((animationFrameId) =>
            window.clearTimeout(animationFrameId),
        );
        vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (this: HTMLElement) {
            const top = getTestElementTop(this);
            const height = this.dataset.testid === 'purchase-action' ? PURCHASE_ACTION_HEIGHT : 0;

            return {
                bottom: top + height,
                height,
                left: 0,
                right: 0,
                top,
                width: 0,
                x: 0,
                y: top,
                toJSON: vi.fn(),
            };
        });
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    test.each([false, true])(
        'hides a single navigation item while preserving the sticky action (desktop: %s)',
        async (desktop) => {
            isDesktop = desktop;

            render(
                <ProductDetailSectionNavigation
                    activeSection={null}
                    product={regularProduct}
                    purchaseActionRef={createRef<HTMLElement>()}
                    sections={[{ id: 'reviews', label: 'Reviews' }]}
                    stickyActionBoundaryRef={createRef<HTMLElement>()}
                    onSectionClick={vi.fn()}
                />,
            );

            expect(screen.queryByRole('navigation')).not.toBeInTheDocument();
            expect(screen.queryByRole('button', { name: 'Reviews' })).not.toBeInTheDocument();
            await waitFor(() => expect(screen.getByTestId('sticky-action')).toHaveAttribute('data-visible', 'true'));
        },
    );

    test('allows navigation between multiple sections', () => {
        const onSectionClick = vi.fn();

        render(
            <ProductDetailSectionNavigation
                activeSection={null}
                purchaseActionRef={createRef<HTMLElement>()}
                sections={[
                    { id: 'overview', label: 'Overview' },
                    { id: 'reviews', label: 'Reviews' },
                ]}
                stickyActionBoundaryRef={createRef<HTMLElement>()}
                onSectionClick={onSectionClick}
            />,
        );
        fireEvent.click(screen.getByRole('button', { name: 'Reviews' }));

        expect(screen.getByRole('navigation')).toBeInTheDocument();
        expect(onSectionClick).toHaveBeenCalledWith('reviews');
    });

    test('keeps the mobile sticky action hidden during viewport boundary fluctuations', async () => {
        const stickyActionBoundaryRef = createRef<HTMLDivElement>();

        render(
            <>
                <ProductDetailSectionNavigation
                    activeSection={null}
                    product={regularProduct}
                    purchaseActionRef={createRef<HTMLElement>()}
                    sections={[{ id: 'overview', label: 'Overview' }]}
                    stickyActionBoundaryRef={stickyActionBoundaryRef}
                    onSectionClick={vi.fn()}
                />
                <div data-testid="sticky-boundary" ref={stickyActionBoundaryRef} />
            </>,
        );

        await waitFor(() => expect(screen.getByTestId('sticky-action')).toHaveAttribute('data-visible', 'true'));

        boundaryTop = window.innerHeight;
        fireEvent.scroll(window);

        await waitFor(() => expect(screen.getByTestId('sticky-action')).toHaveAttribute('data-visible', 'false'));

        boundaryTop = window.innerHeight + 40;
        fireEvent.resize(window);

        await waitFor(() => expect(screen.getByTestId('sticky-action')).toHaveAttribute('data-visible', 'false'));

        boundaryTop = window.innerHeight + 100;
        fireEvent.scroll(window);

        await waitFor(() => expect(screen.getByTestId('sticky-action')).toHaveAttribute('data-visible', 'true'));
    });

    test('shows the mobile floating action only once the buy box action is scrolled past', async () => {
        const purchaseActionRef = createRef<HTMLDivElement>();
        purchaseActionTop = -1;

        render(
            <>
                <div data-testid="purchase-action" ref={purchaseActionRef} />
                <ProductDetailSectionNavigation
                    activeSection={null}
                    product={regularProduct}
                    purchaseActionRef={purchaseActionRef}
                    sections={[{ id: 'overview', label: 'Overview' }]}
                    stickyActionBoundaryRef={createRef<HTMLElement>()}
                    onSectionClick={vi.fn()}
                />
            </>,
        );

        await waitFor(() => expect(screen.getByTestId('sticky-action')).toHaveAttribute('data-visible', 'true'));

        purchaseActionTop = window.innerHeight - 20;
        fireEvent.scroll(window);

        await waitFor(() => expect(screen.getByTestId('sticky-action')).toHaveAttribute('data-visible', 'false'));

        purchaseActionTop = -1;
        fireEvent.scroll(window);

        await waitFor(() => expect(screen.getByTestId('sticky-action')).toHaveAttribute('data-visible', 'true'));

        purchaseActionTop = 0;
        fireEvent.scroll(window);

        await waitFor(() => expect(screen.getByTestId('sticky-action')).toHaveAttribute('data-visible', 'false'));
    });

    test('keeps the mobile floating action of a product without sections until the end of the page', async () => {
        const purchaseActionRef = createRef<HTMLDivElement>();
        const stickyActionBoundaryRef = createRef<HTMLDivElement>();

        const setRemainingScroll = (remainingScroll: number) =>
            vi
                .spyOn(document.documentElement, 'scrollHeight', 'get')
                .mockReturnValue(window.scrollY + window.innerHeight + remainingScroll);

        vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(FLOATING_ACTION_HEIGHT);
        purchaseActionTop = -1;
        boundaryTop = 100;
        setRemainingScroll(1_000);

        render(
            <>
                <div data-testid="purchase-action" ref={purchaseActionRef} />
                <ProductDetailSectionNavigation
                    activeSection={null}
                    product={regularProduct}
                    purchaseActionRef={purchaseActionRef}
                    sections={[]}
                    stickyActionBoundaryRef={stickyActionBoundaryRef}
                    onSectionClick={vi.fn()}
                />
                <div data-testid="sticky-boundary" ref={stickyActionBoundaryRef} />
            </>,
        );

        await waitFor(() => expect(screen.getByTestId('sticky-action')).toHaveAttribute('data-visible', 'true'));

        setRemainingScroll(FLOATING_ACTION_HEIGHT);
        fireEvent.scroll(window);

        await waitFor(() => expect(screen.getByTestId('sticky-action')).toHaveAttribute('data-visible', 'false'));

        setRemainingScroll(1_000);
        fireEvent.scroll(window);

        await waitFor(() => expect(screen.getByTestId('sticky-action')).toHaveAttribute('data-visible', 'true'));
    });

    test('offers the variant choice in the mobile floating action of a main variant once its sections start', async () => {
        otherElementTop = 1;

        render(
            <ProductDetailSectionNavigation
                activeSection={null}
                product={mainVariant}
                sections={[{ id: 'overview', label: 'Overview' }]}
                stickyActionBoundaryRef={createRef<HTMLElement>()}
                onSectionClick={vi.fn()}
            />,
        );

        await waitFor(() => expect(screen.getByTestId('sticky-action')).toHaveAttribute('data-visible', 'false'));

        otherElementTop = -1;
        fireEvent.scroll(window);

        await waitFor(() => expect(screen.getByTestId('sticky-action')).toHaveAttribute('data-visible', 'true'));
    });

    test.each([
        { product: mainVariant, sections: [{ id: 'overview', label: 'Overview' }] },
        { product: regularProduct, sections: [] },
    ])('keeps the desktop navigation without a sticky action (%#)', ({ product, sections }) => {
        isDesktop = true;

        render(
            <ProductDetailSectionNavigation
                activeSection={null}
                product={product}
                purchaseActionRef={createRef<HTMLElement>()}
                sections={sections}
                stickyActionBoundaryRef={createRef<HTMLElement>()}
                onSectionClick={vi.fn()}
            />,
        );

        expect(screen.queryByTestId('sticky-action')).not.toBeInTheDocument();
    });
});
