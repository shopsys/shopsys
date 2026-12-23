import { render, screen } from '@testing-library/react';
import { ProductsList } from 'components/Blocks/Product/ProductsList/ProductsList';
import { ProductsListContent } from 'components/Blocks/Product/ProductsList/ProductsListContent';
import { CategoryDetailProductsWrapperPlaceholder } from 'components/Pages/CategoryDetail/CategoryDetailProductsWrapper/CategoryDetailProductsWrapperPlaceholder';
import type { TypeCategoryDetailFragment } from 'graphql/requests/categories/fragments/CategoryDetailFragment.generated';
import type { TypeListedProductFragment } from 'graphql/requests/products/fragments/ListedProductFragment.generated';
import { GtmMessageOriginType } from 'gtm/enums/GtmMessageOriginType';
import { GtmProductListNameType } from 'gtm/enums/GtmProductListNameType';
import type { PropsWithChildren } from 'react';
import type { ProductListViewModeType } from 'types/product';
import { beforeEach, describe, expect, test, vi } from 'vitest';

const state = vi.hoisted(() => ({ page: 1, productListViewMode: 'grid' as ProductListViewModeType }));

vi.mock('utils/queryParams/useCurrentPageQuery', () => ({ useCurrentPageQuery: () => state.page }));
vi.mock('utils/queryParams/useCurrentLoadMoreQuery', () => ({ useCurrentLoadMoreQuery: () => 0 }));
vi.mock('store/useCookiesStore', () => ({
    useCookiesStore: (selector: (store: { productListViewMode: ProductListViewModeType }) => unknown) =>
        selector({ productListViewMode: state.productListViewMode }),
}));
vi.mock('utils/i18n/useTranslationWrapper', () => ({ default: () => ({ t: (key: string) => key }) }));
vi.mock('utils/cart/useCurrentCart', () => ({
    useCurrentCart: () => ({ cart: null, isCartFetchingOrUnavailable: false }),
}));
vi.mock('utils/productLists/comparison/useComparison', () => ({
    useComparison: () => ({ isProductInComparison: () => false, isProductOrItsVariantInComparison: () => false }),
}));
vi.mock('utils/productLists/wishlist/useWishlist', () => ({
    useWishlist: () => ({ isProductInWishlist: () => false, isProductOrItsVariantInWishlist: () => false }),
}));
vi.mock('components/providers/AuthorizationProvider', () => ({
    useAuthorization: () => ({ canCreateOrder: true, canSeePrices: true }),
}));
vi.mock('components/providers/DomainConfigProvider', () => ({
    useDomainConfig: () => ({ url: 'https://example.com' }),
}));
vi.mock('components/Basic/ExtendedNextLink/ExtendedNextLink', () => ({
    ExtendedNextLink: ({ children }: PropsWithChildren) => <div>{children}</div>,
}));
vi.mock('graphql/requests/products/queries/ProductListItemImagesQuery.generated', () => ({
    useProductListItemImagesQuery: () => [{ data: undefined }, vi.fn()],
}));
vi.mock('components/Blocks/Adverts/Adverts', () => ({ Adverts: () => null }));
vi.mock('components/Blocks/Product/ProductAvailability', () => ({ ProductAvailability: () => null }));
vi.mock('components/Blocks/Product/ProductFlags', () => ({ ProductFlags: () => null }));
vi.mock('components/Blocks/Product/ProductPrice', () => ({ ProductPrice: () => null }));
vi.mock('components/Blocks/Product/ProductsList/ProductListItemActions', () => ({
    ProductListItemAddToCart: () => null,
    ProductListItemButtons: () => null,
}));
vi.mock('components/Blocks/ProductReviews/ProductListReviewsSummaryLink', () => ({
    ProductListReviewsSummaryLink: () => null,
}));

const getProducts = (imagesCount: number) =>
    Array.from({ length: 6 }, (_, index) => ({
        uuid: `product-${index}`,
        catalogNumber: `${index}`,
        fullName: `Product ${index}`,
        slug: `/product-${index}`,
        flags: [],
        price: { percentageDiscount: null },
        availability: { name: 'In stock' },
        mainImage: { __typename: 'Image', name: `Image ${index}`, url: `https://example.com/${index}.jpg` },
        imagesCount,
    })) as unknown as TypeListedProductFragment[];

const listProps = {
    gtmMessageOrigin: GtmMessageOriginType.other,
    gtmProductListName: GtmProductListNameType.other,
};

const getImageLoading = () =>
    screen.getAllByRole('img').map((image) => [image.getAttribute('loading'), image.getAttribute('fetchpriority')]);

const getImageSources = () => screen.getAllByRole('img').map((image) => image.getAttribute('srcset'));

const categoryWithoutBestsellers = { bestsellers: [] } as unknown as TypeCategoryDetailFragment;
const categoryWithBestsellers = { bestsellers: [{ uuid: 'bestseller' }] } as TypeCategoryDetailFragment;

const imageLoadingOfList = [
    ['eager', 'high'],
    ['eager', null],
    ['eager', null],
    ['eager', null],
    ['lazy', null],
    ['lazy', null],
];

describe('loading of the product list images', () => {
    beforeEach(() => {
        state.page = 1;
        state.productListViewMode = 'grid';
    });

    test.each([
        { name: 'grid', productListViewMode: 'grid', imagesCount: 1 },
        { name: 'grid with image galleries', productListViewMode: 'grid', imagesCount: 3 },
        { name: 'list', productListViewMode: 'list', imagesCount: 1 },
    ] as const)('loads only the first images at once in the $name', ({ productListViewMode, imagesCount }) => {
        state.productListViewMode = productListViewMode;

        render(<ProductsList {...listProps} products={getProducts(imagesCount)} />);

        expect(getImageLoading()).toEqual(imageLoadingOfList);
    });

    test.each(['grid', 'list'] as const)(
        'loads the first images at once also in the server %s of a category',
        (productListViewMode) => {
            state.productListViewMode = productListViewMode;

            render(
                <CategoryDetailProductsWrapperPlaceholder
                    category={categoryWithoutBestsellers}
                    products={getProducts(3)}
                />,
            );

            expect(getImageLoading()).toEqual(imageLoadingOfList);
        },
    );

    test('requests the same image files in the server list of a category and in the full one', () => {
        const products = getProducts(3);
        const { unmount } = render(
            <CategoryDetailProductsWrapperPlaceholder category={categoryWithoutBestsellers} products={products} />,
        );
        const serverImageSources = getImageSources();
        unmount();

        render(<ProductsList {...listProps} products={products} />);

        expect(getImageSources()).toEqual(serverImageSources);
    });

    test('loads the first images at once also on the next pages', () => {
        state.page = 3;

        render(<ProductsList {...listProps} products={getProducts(1)} />);

        expect(getImageLoading()).toEqual(imageLoadingOfList);
    });

    test('keeps all images lazy in a category, where the list is below the bestsellers', () => {
        const products = getProducts(1);
        const { unmount } = render(
            <CategoryDetailProductsWrapperPlaceholder category={categoryWithBestsellers} products={products} />,
        );
        const serverImageLoading = getImageLoading();
        unmount();

        render(<ProductsList {...listProps} category={categoryWithBestsellers} products={products} />);

        expect(serverImageLoading).toEqual(Array(6).fill(['lazy', null]));
        expect(getImageLoading()).toEqual(serverImageLoading);
    });

    test('keeps all images lazy outside the product list, for example in a slider', () => {
        render(<ProductsListContent {...listProps} products={getProducts(1)} />);

        expect(getImageLoading()).toEqual(Array(6).fill(['lazy', null]));
    });
});
