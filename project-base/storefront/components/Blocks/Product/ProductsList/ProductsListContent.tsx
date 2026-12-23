import { DEFAULT_PAGE_SIZE } from 'config/constants';
import { TypeCompactProductFragment } from 'graphql/requests/products/fragments/CompactProductFragment.generated';
import { TypeListedProductFragment } from 'graphql/requests/products/fragments/ListedProductFragment.generated';
import { GtmMessageOriginType } from 'gtm/enums/GtmMessageOriginType';
import { GtmProductListNameType } from 'gtm/enums/GtmProductListNameType';
import { Fragment, ReactNode, RefObject } from 'react';
import { SwipeableHandlers } from 'react-swipeable';
import { useCurrentCart } from 'utils/cart/useCurrentCart';
import { useComparison } from 'utils/productLists/comparison/useComparison';
import { useWishlist } from 'utils/productLists/wishlist/useWishlist';
import { useCurrentPageQuery } from 'utils/queryParams/useCurrentPageQuery';
import { CompactProductItemProps, CompactProductListItem } from './CompactProductListItem';
import { getProductImageLoadingProps } from './getProductImageLoadingProps';
import { ProductItemProps, ProductListItem, ProductListViewModeType } from './ProductListItem';

type ProductListPresentationProps<T extends TypeCompactProductFragment> = {
    products: T[];
    gtmProductListName: GtmProductListNameType;
    gtmMessageOrigin: GtmMessageOriginType;
    ref?: RefObject<HTMLUListElement | null>;
    productRefs?: RefObject<HTMLLIElement | null>[];
    swipeHandlers?: SwipeableHandlers;
    className?: string;
    keyboardFocusableProductIndices?: number[];
    highlightFirstItemBadgeText?: string;
    children?: ReactNode;
};

type ItemPresentationProps<T> = {
    product: T;
    listIndex: number;
    gtmProductListName: GtmProductListNameType;
    gtmMessageOrigin: GtmMessageOriginType;
    ref?: RefObject<HTMLLIElement | null>;
    allowKeyboardFocus: boolean;
    highlightBadgeText?: string;
};

const ProductListPresentation = <T extends TypeCompactProductFragment>({
    products,
    gtmProductListName,
    gtmMessageOrigin = GtmMessageOriginType.other,
    ref,
    productRefs,
    swipeHandlers,
    className,
    keyboardFocusableProductIndices,
    highlightFirstItemBadgeText,
    children,
    renderItem,
}: ProductListPresentationProps<T> & { renderItem: (props: ItemPresentationProps<T>, index: number) => ReactNode }) => {
    const currentPage = useCurrentPageQuery();

    return (
        <ul className={className} ref={ref} {...swipeHandlers}>
            {products.map((product, index) => (
                <Fragment key={product.uuid}>
                    {renderItem(
                        {
                            product,
                            listIndex: (currentPage - 1) * DEFAULT_PAGE_SIZE + index,
                            gtmProductListName,
                            gtmMessageOrigin,
                            ref: productRefs?.[index],
                            allowKeyboardFocus:
                                !keyboardFocusableProductIndices || keyboardFocusableProductIndices.includes(index),
                            highlightBadgeText:
                                highlightFirstItemBadgeText && index === 0 && products.length > 1
                                    ? highlightFirstItemBadgeText
                                    : undefined,
                        },
                        index,
                    )}
                </Fragment>
            ))}
            {children}
        </ul>
    );
};

type ProductsListProps = ProductListPresentationProps<TypeListedProductFragment & { imagesCount?: number }> & {
    productItemProps?: Partial<ProductItemProps>;
    productListViewMode?: ProductListViewModeType;
    isWithImageGallery?: boolean;
    eagerImagesCount?: number;
};

export const ProductsListContent: FC<ProductsListProps> = ({
    productItemProps,
    productListViewMode = 'grid',
    isWithImageGallery,
    eagerImagesCount = 0,
    ...props
}) => {
    const { toggleProductInComparison, isProductInComparison, isProductOrItsVariantInComparison } = useComparison();
    const { toggleProductInWishlist, isProductInWishlist, isProductOrItsVariantInWishlist } = useWishlist();
    const { cart, isCartFetchingOrUnavailable } = useCurrentCart();
    const currentCart = { cart, isCartFetchingOrUnavailable };

    const renderProductListItem = (
        item: ItemPresentationProps<ProductsListProps['products'][number]>,
        index: number,
    ) => {
        const isMainVariant = item.product.__typename === 'MainVariant';

        return (
            <ProductListItem
                {...item}
                imageCount={item.product.imagesCount}
                imageLoadingProps={getProductImageLoadingProps(index, eagerImagesCount)}
                isWithImageGallery={isWithImageGallery}
                productListViewMode={productListViewMode}
                isProductInComparison={isProductOrItsVariantInComparison(item.product.uuid)}
                isProductInWishlist={isProductOrItsVariantInWishlist(item.product.uuid)}
                // A main variant opens the variant selection unless the whole family was stored earlier.
                isComparisonVariantSelection={isMainVariant && !isProductInComparison(item.product.uuid)}
                isWishlistVariantSelection={isMainVariant && !isProductInWishlist(item.product.uuid)}
                toggleProductInComparison={() =>
                    toggleProductInComparison(item.product, item.gtmProductListName, item.listIndex)
                }
                toggleProductInWishlist={() =>
                    toggleProductInWishlist(item.product, item.gtmProductListName, item.listIndex)
                }
                {...productItemProps}
                currentCart={currentCart}
            />
        );
    };

    return <ProductListPresentation {...props} renderItem={renderProductListItem} />;
};

type CompactProductsListProps = ProductListPresentationProps<TypeCompactProductFragment> & {
    productItemProps?: Partial<CompactProductItemProps>;
};

export const CompactProductsListContent: FC<CompactProductsListProps> = ({ productItemProps, ...props }) => (
    <ProductListPresentation
        {...props}
        renderItem={(item) => <CompactProductListItem {...item} {...productItemProps} />}
    />
);
