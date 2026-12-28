import { screen } from '@testing-library/react';
import { ProductsListContent } from 'components/Blocks/Product/ProductsList/ProductsListContent';
import { TypeListedProductFragment } from 'graphql/requests/products/fragments/ListedProductFragment.generated';
import { GtmMessageOriginType } from 'gtm/enums/GtmMessageOriginType';
import { GtmProductListNameType } from 'gtm/enums/GtmProductListNameType';
import { ComponentProps } from 'react';
import { describe, expect, test, vi } from 'vitest';
import { createProduct } from '../../../../helpers/productFixture';
import { renderWithTooltipProvider } from '../../../../helpers/renderWithTooltipProvider';

vi.mock('components/Basic/ExtendedNextLink/ExtendedNextLink', () => ({
    ExtendedNextLink: ({
        preventRedirectOnTextSelection: _preventRedirectOnTextSelection,
        type: _type,
        ...props
    }: ComponentProps<'a'> & { preventRedirectOnTextSelection?: boolean }) => <a {...props} />,
}));
vi.mock('components/Blocks/Product/ProductsList/ProductListItemActions', () => ({
    ProductListItemAddToCart: () => null,
    ProductListItemButtons: () => null,
}));
vi.mock('components/Blocks/ProductReviews/ProductListReviewsSummaryLink', () => ({
    ProductListReviewsSummaryLink: () => null,
}));
vi.mock('components/providers/AuthorizationProvider', () => ({
    useAuthorization: () => ({ canCreateOrder: true, canSeePrices: true }),
}));
vi.mock('components/providers/DomainConfigProvider', () => ({
    useDomainConfig: () => ({ url: 'https://example.com' }),
}));
vi.mock('utils/cart/useCurrentCart', () => ({
    useCurrentCart: () => ({ cart: undefined, isCartFetchingOrUnavailable: false }),
}));
vi.mock('utils/formatting/useFormatPrice', () => ({ useFormatPrice: () => (price: string) => `€${price}` }));
vi.mock('utils/i18n/useTranslationWrapper', () => ({ default: () => ({ t: (key: string) => key }) }));
vi.mock('utils/productLists/comparison/useComparison', () => ({
    useComparison: () => ({
        isProductInComparison: () => false,
        isProductOrItsVariantInComparison: () => false,
        toggleProductInComparison: vi.fn(),
    }),
}));
vi.mock('utils/productLists/wishlist/useWishlist', () => ({
    useWishlist: () => ({
        isProductInWishlist: () => false,
        isProductOrItsVariantInWishlist: () => false,
        toggleProductInWishlist: vi.fn(),
    }),
}));
vi.mock('utils/queryParams/useCurrentFilterQuery', () => ({ useCurrentFilterQuery: () => null }));
vi.mock('utils/queryParams/useCurrentPageQuery', () => ({ useCurrentPageQuery: () => 1 }));

const renderProductCard = (product: TypeListedProductFragment, productListViewMode: 'grid' | 'list') =>
    renderWithTooltipProvider(
        <ProductsListContent
            gtmMessageOrigin={GtmMessageOriginType.other}
            gtmProductListName={GtmProductListNameType.other}
            productListViewMode={productListViewMode}
            products={[product]}
        />,
    );

describe.each(['grid', 'list'] as const)('product card link in the %s view', (productListViewMode) => {
    test('is named only by the visible product name and described by the price and availability', () => {
        renderProductCard({ ...createProduct('television'), fullName: 'Television' }, productListViewMode);

        const productLink = screen.getByRole('link');

        expect(productLink).toHaveAccessibleName('Television');
        expect(productLink).toHaveAccessibleDescription(/€121.*In stock/);
    });

    test('keeps the number of variants out of the name', () => {
        const mainVariant = {
            ...createProduct('television'),
            __typename: 'MainVariant',
            fullName: 'Television',
            isMainVariant: true,
            variantsCount: 3,
        } as TypeListedProductFragment;

        renderProductCard(mainVariant, productListViewMode);

        expect(screen.getByText(/variants count/)).toBeInTheDocument();
        expect(screen.getByRole('link')).toHaveAccessibleName('Television');
    });
});
