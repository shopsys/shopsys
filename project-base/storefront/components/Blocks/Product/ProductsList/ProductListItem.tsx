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
import type { ProductListViewModeType } from 'types/product';
import { isProductSellable } from 'utils/product/isProductSellable';
import type { ProductImageLoadingProps } from './getProductImageLoadingProps';
import { ProductListItemAddToCart, ProductListItemButtons } from './ProductListItemActions';
import { ProductListItemGridView } from './ProductListItemGridView';
import { ProductListItemListView } from './ProductListItemListView';
import { PREDEFINED_VISIBLE_ITEMS_CONFIGS } from './productListItemConstants';

export type ProductVisibleItemsConfigType = {
    addToCart?: boolean;
    productListButtons?: boolean;
    storeAvailability?: boolean;
    price?: boolean;
    flags?: boolean;
    discount?: boolean;
    priceFromWord?: boolean;
    reviews?: boolean;
};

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
    visibleItemsConfig?: ProductVisibleItemsConfigType;
    size?: 'extraSmall' | 'small' | 'medium' | 'large' | 'extraLarge';
    onClick?: (product: TypeListedProductFragment, index: number) => void;
    textSize?: 'xs' | 'sm';
    textSizePrice?: 'base' | 'lg';
    allowKeyboardFocus?: boolean;
    highlightBadgeText?: string;
    productListViewMode?: ProductListViewModeType;
    imageCount?: number;
    isWithImageGallery?: boolean;
    imageLoadingProps?: ProductImageLoadingProps;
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
            visibleItemsConfig = PREDEFINED_VISIBLE_ITEMS_CONFIGS.largeItem,
            size = 'large',
            textSize = 'sm',
            textSizePrice = 'lg',
            onClick,
            allowKeyboardFocus = true,
            highlightBadgeText,
            productListViewMode = 'grid',
            imageCount,
            isWithImageGallery = false,
            imageLoadingProps,
        },
        ref,
    ) => {
        const { url } = useDomainConfig();
        const { canCreateOrder, canSeePrices } = useAuthorization();
        const isProductActionDependentOnCart =
            visibleItemsConfig.addToCart && canCreateOrder && isProductSellable(product);
        const shouldShowProductActionSkeleton =
            !!isProductActionDependentOnCart && currentCart.isCartFetchingOrUnavailable;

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
                    imageLoadingProps={imageLoadingProps}
                    isComparisonVariantSelection={isComparisonVariantSelection}
                    isProductInComparison={isProductInComparison}
                    isProductInWishlist={isProductInWishlist}
                    isWishlistVariantSelection={isWishlistVariantSelection}
                    listIndex={listIndex}
                    product={product}
                    shouldShowProductActionSkeleton={shouldShowProductActionSkeleton}
                    toggleProductInComparison={toggleProductInComparison}
                    toggleProductInWishlist={toggleProductInWishlist}
                    visibleItemsConfig={visibleItemsConfig}
                    onProductClick={handleProductClick}
                />
            );
        }

        return (
            <ProductListItemGridView
                allowKeyboardFocus={allowKeyboardFocus}
                className={className}
                forwardedRef={ref}
                highlightBadgeText={highlightBadgeText}
                imageCount={imageCount}
                imageLoadingProps={imageLoadingProps}
                isWithImageGallery={isWithImageGallery}
                product={product}
                size={size}
                textSize={textSize}
                textSizePrice={textSizePrice}
                visibleItemsConfig={visibleItemsConfig}
                onProductClick={handleProductClick}
                productListButtons={
                    visibleItemsConfig.productListButtons && (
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
                    )
                }
                availability={
                    visibleItemsConfig.storeAvailability &&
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
                    visibleItemsConfig.addToCart && (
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
