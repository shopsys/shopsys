import { cleanup, render, screen } from '@testing-library/react';
import { CartInHeader } from 'components/Layout/Header/Cart/CartInHeader';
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

describe('CartInHeader', () => {
    beforeEach(() => {
        useCurrentCartMock.mockReturnValue({ cart: filledCart, isCartFetchingOrUnavailable: false });
    });

    afterEach(() => {
        cleanup();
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
});
