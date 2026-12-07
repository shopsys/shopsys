import { ExtendedNextLink } from 'components/Basic/ExtendedNextLink/ExtendedNextLink';
import { Flag } from 'components/Basic/Flag/Flag';
import { VariantIcon } from 'components/Basic/Icon/VariantIcon';
import { ProductFlags } from 'components/Blocks/Product/ProductFlags';
import { ProductPrice } from 'components/Blocks/Product/ProductPrice';
import { ProductListReviewsSummaryLink } from 'components/Blocks/ProductReviews/ProductListReviewsSummaryLink';
import { TIDs } from 'cypress/tids';
import type { TypeCompactProductFragment } from 'graphql/requests/products/fragments/CompactProductFragment.generated';
import { type ReactNode, type Ref, useRef } from 'react';
import { twJoin } from 'tailwind-merge';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { twMergeCustom } from 'utils/twMerge';
import type { ProductItemProps } from './ProductListItem';
import { ProductListItemGalleryControls } from './ProductListItemGalleryControls';
import {
    getProductListItemImageSize,
    ProductListItemImage,
    type ProductListItemImageHandle,
} from './ProductListItemImage';
import { useProductListItemLinkDescription } from './useProductListItemLinkDescription';

type ProductListItemGridViewProps = Pick<
    ProductItemProps,
    | 'imageCount'
    | 'isWithImageGallery'
    | 'size'
    | 'textSize'
    | 'textSizePrice'
    | 'allowKeyboardFocus'
    | 'className'
    | 'highlightBadgeText'
> & {
    product: TypeCompactProductFragment;
    visibleItemsConfig: NonNullable<ProductItemProps['visibleItemsConfig']>;
    onProductClick: () => void;
    /** Runs only when the product link navigates in this tab, not when it opens elsewhere (new tab, window). */
    onProductNavigate?: () => void;
    forwardedRef: Ref<HTMLLIElement>;
    productListButtons?: ReactNode;
    availability?: ReactNode;
    addToCart?: ReactNode;
};

export const ProductListItemGridView: FC<ProductListItemGridViewProps> = ({
    allowKeyboardFocus,
    className,
    forwardedRef,
    highlightBadgeText,
    imageCount,
    isWithImageGallery = false,
    onProductClick,
    onProductNavigate,
    product,
    size = 'large',
    textSize = 'sm',
    textSizePrice = 'lg',
    visibleItemsConfig,
    productListButtons,
    availability,
    addToCart,
}) => {
    const { t } = useTranslation();
    const productListItemImageRef = useRef<ProductListItemImageHandle>(null);
    const isImageGalleryEnabled = isWithImageGallery && (imageCount ?? 0) > 1;
    const { availabilityDescriptionId, priceDescriptionId, productLinkAriaDescribedBy } =
        useProductListItemLinkDescription(product, visibleItemsConfig);

    return (
        <li
            data-tid={TIDs.blocks_product_list_listeditem_ + product.catalogNumber}
            ref={forwardedRef}
            className={twMergeCustom(
                'group rounded-product-card border-background-more bg-background-more relative flex flex-col border p-2.5 text-left transition-[box-shadow,border-color,background-color,color] duration-200 ease-out select-text sm:p-5 pointer-fine:hover:shadow-[0_8px_18px_-12px_rgb(37_40_61/30%),0_2px_6px_-4px_rgb(37_40_61/16%)]',
                'hover:border-border-less hover:bg-background-default',
                highlightBadgeText && 'bg-background-accent/20 hover:border-border-active',
                className,
            )}
        >
            {(highlightBadgeText || productListButtons || visibleItemsConfig.flags || visibleItemsConfig.discount) && (
                <div className="z-above relative grid grid-cols-[minmax(0,1fr)_auto] items-start gap-1">
                    <div className="relative min-w-0">
                        <div className="flex min-h-11 flex-col items-start gap-1">
                            {highlightBadgeText && (
                                <Flag className="max-w-full" type="highlight">
                                    <span className="line-clamp-2 wrap-break-word">{highlightBadgeText}</span>
                                </Flag>
                            )}

                            <ProductFlags
                                flags={product.flags}
                                percentageDiscount={product.price.percentageDiscount}
                                variant="gridHeader"
                                visibleItemsConfig={visibleItemsConfig}
                            />
                        </div>
                    </div>

                    {productListButtons && (
                        // pulled into the corner by the 4px inner space of the icon buttons, so the icons line up
                        // with the content of the card
                        <div className="col-start-2 -mt-1 -mr-1 flex shrink-0 items-center">{productListButtons}</div>
                    )}
                </div>
            )}

            <div className="grid grow grid-cols-1 grid-rows-[auto_auto_minmax(0,1fr)_auto_auto_auto_auto]">
                <ExtendedNextLink
                    data-pagination-item-link
                    preventRedirectOnTextSelection
                    className="group/product-link rounded-product-card text-text-default hover:text-text-default col-start-1 row-start-1 row-end-7 -mx-2.5 grid grid-cols-1 grid-rows-subgrid px-2.5 no-underline select-text hover:no-underline focus-visible:outline-hidden sm:-mx-5 sm:px-5"
                    data-focus-color="preserve"
                    draggable={false}
                    href={product.slug}
                    tabIndex={allowKeyboardFocus ? 0 : -1}
                    type={product.isMainVariant ? 'productMainVariant' : 'product'}
                    aria-label={t('Go to product page of {{ productName }}', {
                        ns: 'accessibility',
                        productName: product.fullName,
                    })}
                    aria-describedby={productLinkAriaDescribedBy}
                    onMouseUp={onProductClick}
                    onNavigate={onProductNavigate}
                >
                    <div className="row-start-1">
                        <ProductListItemImage
                            imageCount={imageCount}
                            isProductFlagsVisible={false}
                            isWithImageGallery={isWithImageGallery}
                            product={product}
                            ref={productListItemImageRef}
                            size={size}
                            visibleItemsConfig={visibleItemsConfig}
                        />
                    </div>

                    <h3
                        className={twJoin(
                            'font-secondary group-hover/product-link:text-text-default row-start-3 mt-2.5 overflow-hidden font-semibold wrap-break-word',
                            textSize === 'xs' ? 'text-xs lg:text-xs' : 'text-sm lg:text-sm',
                        )}
                    >
                        <span className="rounded-detail group-focus-visible/product-link:bg-focus-background group-focus-visible/product-link:text-text-default! -mx-1 box-decoration-clone px-1">
                            {product.fullName}
                        </span>
                    </h3>

                    {product.__typename === 'MainVariant' && (
                        <div className="rounded-detail bg-background-default font-secondary group-hover:text-text-default row-start-4 mt-2.5 flex w-fit items-center gap-1.5 px-2.5 py-1.5 text-xs whitespace-nowrap">
                            <VariantIcon className="text-text-accent size-4" fill="currentColor" />
                            {product.variantsCount} {t('variants count', { count: product.variantsCount })}
                        </div>
                    )}

                    {visibleItemsConfig.price && !(product.isMainVariant && product.isSellingDenied) && (
                        <ProductPrice
                            id={priceDescriptionId}
                            className="row-start-5 mt-2.5 min-h-6 sm:min-h-7"
                            isPriceFromVisible={visibleItemsConfig.priceFromWord}
                            productPrice={product.price}
                            textPriceSize={textSizePrice}
                        />
                    )}

                    {availability && (
                        <div
                            id={availabilityDescriptionId}
                            className="xs:min-h-15 row-start-6 mt-2.5 min-h-10 sm:min-h-10"
                        >
                            {availability}
                        </div>
                    )}
                </ExtendedNextLink>

                {visibleItemsConfig.reviews && (
                    <ProductListReviewsSummaryLink
                        allowKeyboardFocus={allowKeyboardFocus}
                        className="z-above relative col-start-1 row-start-2 mt-2.5 min-w-0"
                        isReviewCountWrappedOnMobile
                        product={product}
                    />
                )}

                {isImageGalleryEnabled && (
                    <ProductListItemGalleryControls
                        imageHeight={getProductListItemImageSize(size)}
                        onNext={() => productListItemImageRef.current?.selectNextImage()}
                        onPrepareGallery={() => productListItemImageRef.current?.prepareGallery()}
                        onPrevious={() => productListItemImageRef.current?.selectPreviousImage()}
                    />
                )}

                {addToCart && <div className="col-start-1 row-start-7 mt-2.5 w-full">{addToCart}</div>}
            </div>
        </li>
    );
};
