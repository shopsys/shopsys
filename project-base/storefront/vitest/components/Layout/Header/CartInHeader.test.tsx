import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { CartInHeader } from 'components/Layout/Header/Cart/CartInHeader';
import { HEADER_PANEL_OPEN_DELAY } from 'components/Layout/Header/headerUtils';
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

vi.mock('components/Layout/Header/Cart/CartInHeaderList', () => ({
    CartInHeaderList: () => <div>Cart list</div>,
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

// the wrapper and the mobile button share the name, the wrapper comes first
const getCartWrapper = () => screen.getAllByRole('button', { name: /^Cart, \{\{ count \}\} items/ })[0];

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
        useCurrentCartMock.mockReturnValue({ cart: undefined, isCartFetchingOrUnavailable: true });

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

        fireEvent.keyDown(getCartWrapper(), { key: 'Enter' });
        act(() => {
            vi.advanceTimersByTime(0);
        });

        expect(screen.getByTestId('cart-popover')).toBeTruthy();
    });

    test('opens the popover after the hover delay', () => {
        render(<CartInHeader />);

        fireEvent.mouseEnter(getCartWrapper());
        act(() => {
            vi.advanceTimersByTime(HEADER_PANEL_OPEN_DELAY - 1);
        });

        expect(screen.queryByTestId('cart-popover')).toBeNull();

        act(() => {
            vi.advanceTimersByTime(1);
        });

        expect(screen.getByTestId('cart-popover')).toBeTruthy();
    });

    test('moves the focus to the cart link when the last product is removed from the open popover', () => {
        const { rerender } = render(<CartInHeader />);

        fireEvent.keyDown(getCartWrapper(), { key: 'Enter' });
        act(() => {
            vi.advanceTimersByTime(0);
        });

        useCurrentCartMock.mockReturnValue({ cart: emptyCart, isCartFetchingOrUnavailable: false });
        rerender(<CartInHeader />);

        expect(document.activeElement).toBe(screen.getByRole('link', { name: 'Empty cart. Go to cart page' }));
        expect(screen.queryByTestId('cart-popover')).toBeNull();
    });
});
