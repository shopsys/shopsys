import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { CartInHeader } from 'components/Layout/Header/Cart/CartInHeader';
import { HEADER_PANEL_OPEN_DELAY } from 'components/Layout/Header/headerUtils';
import { TIDs } from 'cypress/tids';
import { useRef } from 'react';
import { useFocusTrap } from 'utils/useFocusTrap';
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';

const { useCurrentCartMock } = vi.hoisted(() => ({
    useCurrentCartMock: vi.fn(),
}));

vi.mock('components/Basic/Drawer/Drawer', () => ({
    Drawer: () => null,
}));

vi.mock('components/Basic/ExtendedNextLink/ExtendedNextLink', () => ({
    ExtendedNextLink: ({
        children,
        href,
        tid,
        skeletonType: _skeletonType,
        ...linkProps
    }: React.PropsWithChildren<{ href: string; tid?: string; skeletonType?: string }>) => (
        <a data-tid={tid} href={href} {...linkProps}>
            {children}
        </a>
    ),
}));

vi.mock('components/Basic/Overlay/Overlay', () => ({
    Overlay: () => null,
}));

// the real focus trap stays, because it decides where the focus can go when the popover closes
vi.mock('components/Layout/Header/Cart/CartInHeaderList', () => ({
    CartInHeaderList: ({ hideFocusTrap }: { hideFocusTrap?: boolean }) => {
        const contentRef = useRef<HTMLDivElement>(null);
        useFocusTrap(hideFocusTrap ? undefined : contentRef);

        return (
            <div ref={contentRef}>
                <button type="button">Remove product</button>
            </div>
        );
    },
}));

vi.mock('components/Layout/Header/Cart/CartInHeaderPopover', () => ({
    CartInHeaderPopover: ({ children, isActive }: React.PropsWithChildren<{ isActive: boolean }>) =>
        isActive ? <div data-testid="cart-popover">{children}</div> : null,
}));

vi.mock('components/providers/DomainConfigProvider', () => ({
    useDomainConfig: () => ({ url: 'https://example.com' }),
}));

vi.mock('utils/cart/useCurrentCart', () => ({
    useCurrentCart: useCurrentCartMock,
}));

vi.mock('utils/formatting/useFormatPrice', () => ({
    useFormatPrice: () => (price: string) => `${price} Kč`,
}));

vi.mock('utils/i18n/useTranslationWrapper', () => ({
    default: () => ({ t: (key: string) => key }),
}));

vi.mock('utils/staticUrls/getInternationalizedStaticUrls', () => ({
    getInternationalizedStaticUrls: () => ['/cart'],
}));

vi.mock('utils/ui/useMediaMin', () => ({
    useMediaMin: () => true,
}));

const filledCart = {
    items: [{ uuid: 'item-1' }],
    totalItemsPrice: { priceWithVat: '100' },
};

const emptyCart = { items: [], totalItemsPrice: { priceWithVat: '0' } };

const loadingCart = { cart: undefined, isCartFetchingOrUnavailable: true };

const getCartButton = () => screen.getByRole('button', { name: /^Cart, \{\{ count \}\} items/ });

const getCartWrapper = (container: HTMLElement) =>
    container.querySelector(`[data-tid="${TIDs.header_cart}"]`) as HTMLElement;

// Enter and Space click a focused button
const openByKeyboard = () => {
    getCartButton().focus();
    fireEvent.click(getCartButton());
    act(() => {
        vi.advanceTimersByTime(0);
    });
};

describe('CartInHeader', () => {
    beforeEach(() => {
        vi.useFakeTimers();
        useCurrentCartMock.mockReturnValue({ cart: filledCart, isCartFetchingOrUnavailable: false });
    });

    afterEach(() => {
        cleanup();
        vi.useRealTimers();
    });

    test('does not call the cart empty while it is loading', () => {
        useCurrentCartMock.mockReturnValue(loadingCart);

        render(<CartInHeader />);

        expect(screen.getByRole('link', { name: 'Cart' })).toBeTruthy();
    });

    test('shows a neutral label until there is a price to show', () => {
        useCurrentCartMock.mockReturnValue(loadingCart);
        const { rerender } = render(<CartInHeader />);
        expect(screen.getByText('Cart')).toBeVisible();

        useCurrentCartMock.mockReturnValue({ cart: filledCart, isCartFetchingOrUnavailable: false });
        rerender(<CartInHeader className="rerendered" />);

        expect(screen.getByText('100 Kč')).toBeVisible();
        expect(screen.queryByText('Cart')).toBeNull();
    });

    test('calls a loaded cart without products empty', () => {
        useCurrentCartMock.mockReturnValue({ cart: emptyCart, isCartFetchingOrUnavailable: false });

        render(<CartInHeader />);

        expect(screen.getByRole('link', { name: 'Empty cart. Go to cart page' })).toBeTruthy();
    });

    test('opens the popover at once by the keyboard', () => {
        render(<CartInHeader />);

        openByKeyboard();

        expect(screen.getByTestId('cart-popover')).toBeTruthy();
        expect(getCartButton()).toHaveAttribute('aria-expanded', 'true');
    });

    test('offers the cart button and the controls of the popover side by side, not nested', () => {
        const { container } = render(<CartInHeader />);

        openByKeyboard();

        expect(getCartWrapper(container)).not.toHaveAttribute('role');
        expect(getCartButton().querySelector('a, button')).toBeNull();
        expect(getCartButton()).not.toContainElement(screen.getByRole('button', { name: 'Remove product' }));
        // the tile is a shortcut for the mouse, assistive technologies get the button with the same information
        expect(screen.queryByRole('link')).toBeNull();
    });

    test('closes the popover by Escape and returns the focus to the cart button', () => {
        render(<CartInHeader />);
        openByKeyboard();
        const popoverControl = screen.getByRole('button', { name: 'Remove product' });
        popoverControl.focus();

        fireEvent.keyDown(popoverControl, { key: 'Escape' });
        act(() => {
            vi.advanceTimersByTime(0);
        });

        expect(screen.queryByTestId('cart-popover')).toBeNull();
        expect(getCartButton()).toHaveFocus();
    });

    test('opens the popover after the hover delay', () => {
        const { container } = render(<CartInHeader />);

        fireEvent.mouseEnter(getCartWrapper(container));
        act(() => {
            vi.advanceTimersByTime(HEADER_PANEL_OPEN_DELAY - 1);
        });

        expect(screen.queryByTestId('cart-popover')).toBeNull();

        act(() => {
            vi.advanceTimersByTime(1);
        });

        expect(screen.getByTestId('cart-popover')).toBeTruthy();
    });

    test('opens the popover at once when the button is used during the hover delay', () => {
        const { container } = render(<CartInHeader />);

        fireEvent.mouseEnter(getCartWrapper(container));
        openByKeyboard();

        expect(screen.getByTestId('cart-popover')).toBeTruthy();
    });

    test('moves the focus to the cart link when the last product is removed from the open popover', () => {
        const { rerender } = render(<CartInHeader />);

        openByKeyboard();

        useCurrentCartMock.mockReturnValue({ cart: emptyCart, isCartFetchingOrUnavailable: false });
        rerender(<CartInHeader />);

        expect(document.activeElement).toBe(screen.getByRole('link', { name: 'Empty cart. Go to cart page' }));
        expect(screen.queryByTestId('cart-popover')).toBeNull();
    });

    describe('when a cart with products replaces the link shown while loading', () => {
        const renderLoadingCart = () => {
            useCurrentCartMock.mockReturnValue(loadingCart);

            return render(<CartInHeader />);
        };

        const loadFilledCart = (rerender: (ui: React.ReactNode) => void) => {
            useCurrentCartMock.mockReturnValue({ cart: filledCart, isCartFetchingOrUnavailable: false });
            rerender(<CartInHeader />);
        };

        test('moves the focus from the link to the cart button without opening the popover', () => {
            const { rerender } = renderLoadingCart();
            screen.getByRole('link', { name: 'Cart' }).focus();

            loadFilledCart(rerender);

            expect(getCartButton()).toHaveFocus();
            expect(screen.queryByTestId('cart-popover')).toBeNull();
        });

        test('does not take the focus when the customer was not on the link', () => {
            const { rerender } = renderLoadingCart();

            loadFilledCart(rerender);

            expect(document.body).toHaveFocus();
        });

        test('does not take the focus when the customer has already left the link', () => {
            const { rerender } = renderLoadingCart();
            const cartLink = screen.getByRole('link', { name: 'Cart' });
            cartLink.focus();
            cartLink.blur();

            loadFilledCart(rerender);

            expect(document.body).toHaveFocus();
        });
    });
});
