import { ProductAvailability } from 'components/Blocks/Product/ProductAvailability';
import { useAuthorization } from 'components/providers/AuthorizationProvider';
import { useDomainConfig } from 'components/providers/DomainConfigProvider';
import type { TypeListedProductFragment } from 'graphql/requests/products/fragments/ListedProductFragment.generated';
import type { GtmMessageOriginType } from 'gtm/enums/GtmMessageOriginType';
import type { GtmProductListNameType } from 'gtm/enums/GtmProductListNameType';
import { onGtmProductClickEventHandler } from 'gtm/handlers/onGtmProductClickEventHandler';
import { forwardRef } from 'react';
import type { CurrentCartType } from 'types/cart';
import type { FunctionComponentProps } from 'types/globals';
import type { ProductListItemDensityType, ProductListViewModeType } from 'types/product';
import { isProductSellable } from 'utils/product/isProductSellable';
import { ProductListItemAddToCart, ProductListItemButtons } from './ProductListItemActions';
import { ProductListItemGridView } from './ProductListItemGridView';
import { ProductListItemListView } from './ProductListItemListView';

export type { ProductListViewModeType } from 'types/product';

export type ProductItemProps = {
    currentCart: Pick<CurrentCartType, 'cart' | 'isCartFetchingOrUnavailable'>;
    product: TypeListedProductFragment;
    listIndex: number;
    gtmProductListName: GtmProductListNameType;
    gtmMessageOrigin: GtmMessageOriginType;
    isProductInComparison: boolean;
    isProductInWishlist: boolean;
    isComparisonVariantSelection?: boolean;
    isWishlistVariantSelection?: boolean;
    toggleProductInComparison: () => void;
    toggleProductInWishlist: () => void;
    density?: ProductListItemDensityType;
    onClick?: (product: TypeListedProductFragment, index: number) => void;
    allowKeyboardFocus?: boolean;
    highlightBadgeText?: string;
    productListViewMode?: ProductListViewModeType;
    imageCount?: number;
    isWithImageGallery?: boolean;
} & FunctionComponentProps;

export const ProductListItem = forwardRef<HTMLLIElement, ProductItemProps>(
    (
        {
            product,
            currentCart,
            listIndex,
            gtmProductListName,
            gtmMessageOrigin,
            isProductInComparison,
            isProductInWishlist,
            isComparisonVariantSelection,
            isWishlistVariantSelection,
            toggleProductInComparison,
            toggleProductInWishlist,
            className,
            density = 'default',
            onClick,
            allowKeyboardFocus = true,
            highlightBadgeText,
            productListViewMode = 'grid',
            imageCount,
            isWithImageGallery = false,
        },
        ref,
    ) => {
        const { url } = useDomainConfig();
        const { canCreateOrder, canSeePrices } = useAuthorization();
        // The list layout always holds the full card, the grid one only in the default density.
        const isFullCard = productListViewMode === 'list' || density === 'default';
        const isProductActionDependentOnCart = isFullCard && canCreateOrder && isProductSellable(product);
        const shouldShowProductActionSkeleton =
            isProductActionDependentOnCart && currentCart.isCartFetchingOrUnavailable;

        const handleProductClick = () => {
            onGtmProductClickEventHandler(product, gtmProductListName, listIndex, url, !canSeePrices);
            onClick?.(product, listIndex);
        };

        if (productListViewMode === 'list') {
            return (
                <ProductListItemListView
                    allowKeyboardFocus={allowKeyboardFocus}
                    className={className}
                    currentCart={currentCart}
                    forwardedRef={ref}
                    gtmMessageOrigin={gtmMessageOrigin}
                    gtmProductListName={gtmProductListName}
                    highlightBadgeText={highlightBadgeText}
                    isComparisonVariantSelection={isComparisonVariantSelection}
                    isProductInComparison={isProductInComparison}
                    isProductInWishlist={isProductInWishlist}
                    isWishlistVariantSelection={isWishlistVariantSelection}
                    listIndex={listIndex}
                    product={product}
                    shouldShowProductActionSkeleton={shouldShowProductActionSkeleton}
                    toggleProductInComparison={toggleProductInComparison}
                    toggleProductInWishlist={toggleProductInWishlist}
                    onProductClick={handleProductClick}
                />
            );
        }

        return (
            <ProductListItemGridView
                allowKeyboardFocus={allowKeyboardFocus}
                className={className}
                density={density}
                forwardedRef={ref}
                highlightBadgeText={highlightBadgeText}
                imageCount={imageCount}
                isWithImageGallery={isWithImageGallery}
                product={product}
                onProductClick={handleProductClick}
                productListButtons={
                    <ProductListItemButtons
                        allowKeyboardFocus={allowKeyboardFocus}
                        isProductInComparison={isProductInComparison}
                        isProductInWishlist={isProductInWishlist}
                        isComparisonVariantSelection={isComparisonVariantSelection}
                        isWishlistVariantSelection={isWishlistVariantSelection}
                        productName={product.fullName}
                        toggleProductInComparison={toggleProductInComparison}
                        toggleProductInWishlist={toggleProductInWishlist}
                    />
                }
                availability={
                    isFullCard &&
                    !product.isSellingDenied && (
                        <ProductAvailability
                            availability={product.availability}
                            availableStoresCount={product.availableStoresCount}
                            isPersonalPickupOnly={product.isPersonalPickupOnly}
                            isInquiryType={product.isInquiryType}
                        />
                    )
                }
                addToCart={
                    isFullCard && (
                        <ProductListItemAddToCart
                            allowKeyboardFocus={allowKeyboardFocus}
                            currentCart={currentCart}
                            gtmMessageOrigin={gtmMessageOrigin}
                            gtmProductListName={gtmProductListName}
                            listIndex={listIndex}
                            product={product}
                            shouldShowProductActionSkeleton={shouldShowProductActionSkeleton}
                        />
                    )
                }
            />
        );
    },
);

ProductListItem.displayName = 'ProductItem';
