import { render, screen, within } from '@testing-library/react';
import { SavedInWishlist } from 'components/Pages/Cart/SavedInWishlist';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, test, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
    wishlist: undefined as { products: { uuid: string; fullName: string }[] } | null | undefined,
}));

vi.mock('next/dynamic', () => ({
    default: () => (props: { products: { uuid: string; fullName: string }[] }) => (
        <ul data-testid="products-slider">
            {props.products.map((product) => (
                <li key={product.uuid}>{product.fullName}</li>
            ))}
        </ul>
    ),
}));

vi.mock('utils/productLists/wishlist/useWishlist', () => ({
    useWishlistPage: () => ({ wishlist: mocks.wishlist }),
}));

vi.mock('components/Basic/ExtendedNextLink/ExtendedNextLink', () => ({
    ExtendedNextLink: ({ children, href }: { children: ReactNode; href: string }) => <a href={href}>{children}</a>,
}));

vi.mock('components/Basic/Icon/ArrowSecondaryIcon', () => ({
    ArrowSecondaryIcon: () => null,
}));

vi.mock('components/providers/DomainConfigProvider', () => ({
    useDomainConfig: () => ({ url: 'https://example.com/' }),
}));

vi.mock('utils/staticUrls/getInternationalizedStaticUrls', () => ({
    getInternationalizedStaticUrls: (urls: string[]) => urls,
}));

vi.mock('utils/i18n/useTranslationWrapper', () => ({
    default: () => ({ t: (key: string) => key }),
}));

describe('SavedInWishlist', () => {
    beforeEach(() => {
        mocks.wishlist = { products: [{ uuid: 'camera', fullName: 'Camera' }] };
    });

    test('shows the saved products with a link to the wishlist', () => {
        render(<SavedInWishlist />);

        const section = screen.getByRole('region', { name: 'Saved in your wishlist' });
        expect(within(section).getByRole('link', { name: 'Open wishlist' })).toHaveAttribute('href', '/wishlist');
        expect(within(section).getByRole('listitem')).toHaveTextContent('Camera');
    });

    test.each([
        ['an empty wishlist', null],
        ['a wishlist that is still loading', undefined],
    ])('is not shown for %s', (_, wishlist) => {
        mocks.wishlist = wishlist;

        render(<SavedInWishlist />);

        expect(screen.queryByRole('region')).not.toBeInTheDocument();
    });
});
