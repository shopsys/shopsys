import { fireEvent, screen, within } from '@testing-library/react';
import { ProductComparisonHeadItem } from 'components/Pages/ProductComparison/ProductComparisonHeadItem';
import { PRODUCT_COMPARISON_STICKY_TRIGGER_ID } from 'components/Pages/ProductComparison/productComparisonConstants';
import { Reorder } from 'framer-motion';
import { TypeProductInProductListFragment } from 'graphql/requests/productLists/fragments/ProductInProductListFragment.generated';
import type React from 'react';
import { describe, expect, test, vi } from 'vitest';
import { renderWithTooltipProvider as render } from 'vitest/helpers/renderWithTooltipProvider';

vi.mock('components/Basic/ExtendedNextLink/ExtendedNextLink', () => ({
    ExtendedNextLink: ({
        children,
        className,
        href,
        'aria-label': ariaLabel,
    }: {
        children: React.ReactNode;
        className?: string;
        href: string;
        'aria-label'?: string;
    }) => (
        <a aria-label={ariaLabel} className={className} href={href}>
            {children}
        </a>
    ),
}));

vi.mock('components/Blocks/Product/ProductPrice', () => ({ ProductPrice: () => <span>€100</span> }));
vi.mock('components/Blocks/Product/ProductAvailability', () => ({ ProductAvailability: () => <span>In stock</span> }));

vi.mock('components/Basic/Image/Image', () => ({
    Image: ({ alt }: { alt: string }) => <span aria-label={alt} role="img" />,
}));

vi.mock('components/Blocks/Product/ButtonsAction/ProductCompareButton', () => ({
    ProductCompareButton: () => null,
}));

vi.mock('components/Blocks/Product/ButtonsAction/ProductWishlistButton', () => ({
    ProductWishlistButton: () => null,
}));

vi.mock('components/Blocks/Product/ProductAction', () => ({
    ProductAction: () => null,
}));

vi.mock('components/Blocks/Product/ProductFlags', () => ({
    ProductFlags: () => null,
}));

vi.mock('components/providers/AuthorizationProvider', () => ({
    useAuthorization: () => ({ canSeePrices: true }),
}));

vi.mock('components/providers/DomainConfigProvider', () => ({
    useDomainConfig: () => ({ defaultLocale: 'en', url: 'https://example.com' }),
}));

vi.mock('graphql/requests/settings/queries/SettingsQuery.generated', () => ({
    useSettingsQuery: () => [
        {
            data: {
                settings: {
                    productReviewsEnabled: true,
                    productReviewMinimalAverageRatingForListing: null,
                },
            },
        },
    ],
}));

vi.mock('utils/i18n/useTranslationWrapper', () => ({
    default: () => ({
        t: (key: string, options?: Record<string, string>) =>
            Object.entries(options ?? {}).reduce(
                (translatedKey, [optionKey, optionValue]) =>
                    translatedKey.replaceAll(`{{ ${optionKey} }}`, optionValue),
                key,
            ),
    }),
}));

vi.mock('utils/productLists/comparison/useComparison', () => ({
    useComparison: () => ({ isProductInComparison: () => false }),
}));

vi.mock('utils/productLists/wishlist/useWishlist', () => ({
    useWishlist: () => ({
        isProductInWishlist: () => false,
        toggleProductInWishlist: vi.fn(),
    }),
}));

describe('ProductComparisonHeadItem', () => {
    const product = {
        __typename: 'RegularProduct',
        catalogNumber: 'ABC123',
        fullName: '32" Philips TV',
        isMainVariant: false,
        mainCategory: { name: 'TV, audio' },
        mainImage: { name: null, url: '/image.jpg' },
        price: { percentageDiscount: 0 },
        reviewsSummary: { averageRating: 4.5, totalCount: 2 },
        slug: '/32-philips-tv',
        uuid: 'product-uuid',
    } as TypeProductInProductListFragment;

    test('shows the product rating outside the image and product name link', () => {
        render(
            <Reorder.Group values={[product.uuid]} onReorder={vi.fn()}>
                <ProductComparisonHeadItem
                    listIndex={0}
                    product={product}
                    stickyTriggerId={PRODUCT_COMPARISON_STICKY_TRIGGER_ID}
                    toggleProductInComparison={vi.fn()}
                />
            </Reorder.Group>,
        );

        const productLink = screen.getByRole('link', { name: 'Go to product page of 32" Philips TV' });
        const reviewsLink = screen.getByRole('link', { name: 'Average rating 4.5 out of 5, go to reviews' });

        expect(reviewsLink).toHaveAttribute('href', '/32-philips-tv#reviews');
        expect(reviewsLink).toHaveTextContent('4.5');
        expect(reviewsLink).toHaveTextContent('2 reviews');
        expect(productLink).not.toContainElement(reviewsLink);
        const productImage = within(productLink).getByRole('img');
        const productName = within(productLink).getByText('32" Philips TV');
        const productNameWrapper = productName.parentElement;

        expect(within(productLink).getByText('€100')).toBeInTheDocument();
        expect(within(productLink).getByText('In stock')).toBeInTheDocument();
        expect(productImage).toBeInTheDocument();
        expect(productImage).toHaveAccessibleName('TV, audio - 32" Philips TV');
        expect(productName).toBeInTheDocument();
        expect(productNameWrapper).not.toHaveClass('text-link-default', 'underline');
        expect(productNameWrapper).not.toHaveClass('group-hover/product-link:text-link-hovered');
        expect(productNameWrapper).not.toHaveClass('group-hover/product-link:underline');
        expect(within(productLink).queryByText('Code: ABC123')).not.toBeInTheDocument();
        expect(within(productLink).queryByText('4.5')).not.toBeInTheDocument();
        expect(productNameWrapper).toHaveAttribute('id', PRODUCT_COMPARISON_STICKY_TRIGGER_ID);
    });
    test('moves the product with arrow keys using a handle separate from its link', () => {
        const onMove = vi.fn();
        render(
            <Reorder.Group values={[product.uuid]} onReorder={vi.fn()}>
                <ProductComparisonHeadItem
                    canReorder
                    listIndex={0}
                    product={product}
                    onMove={onMove}
                    toggleProductInComparison={vi.fn()}
                />
            </Reorder.Group>,
        );
        const handle = screen.getByRole('button', { name: /Reorder/ });
        expect(screen.getByRole('link', { name: /Go to product page/ })).not.toContainElement(handle);
        fireEvent.keyDown(handle, { key: 'ArrowRight' });
        fireEvent.keyDown(handle, { key: 'ArrowLeft' });
        expect(onMove.mock.calls).toEqual([[1], [-1]]);
    });

    test('keeps the product column unfocusable so only the handle reorders it', () => {
        const { container } = render(
            <Reorder.Group values={[product.uuid]} onReorder={vi.fn()}>
                <ProductComparisonHeadItem
                    canReorder
                    columnIndex={0}
                    listIndex={0}
                    product={product}
                    toggleProductInComparison={vi.fn()}
                />
            </Reorder.Group>,
        );

        expect(container.querySelector('[data-comparison-product]')).not.toHaveAttribute('tabindex');
    });
});
