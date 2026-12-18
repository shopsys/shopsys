import { ExtendedNextLink } from 'components/Basic/ExtendedNextLink/ExtendedNextLink';
import { Flag } from 'components/Basic/Flag/Flag';
import { VariantIcon } from 'components/Basic/Icon/VariantIcon';
import { SelectableCode } from 'components/Basic/SelectableCode/SelectableCode';
import { ProductAvailability } from 'components/Blocks/Product/ProductAvailability';
import { ProductFlags } from 'components/Blocks/Product/ProductFlags';
import { ProductPrice } from 'components/Blocks/Product/ProductPrice';
import { ProductListReviewsSummaryLink } from 'components/Blocks/ProductReviews/ProductListReviewsSummaryLink';
import { TIDs } from 'cypress/tids';
import type { MouseEvent, Ref } from 'react';
import { twJoin } from 'tailwind-merge';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { twMergeCustom } from 'utils/twMerge';
import type { ProductItemProps } from './ProductListItem';
import type { ProductListItemLayoutProps } from './ProductListItemActions';
import { ProductListItemAddToCart, ProductListItemButtons } from './ProductListItemActions';
import { ProductListItemImage } from './ProductListItemImage';
import { useProductListItemLinkDescription } from './useProductListItemLinkDescription';

type ProductListItemListViewProps = ProductListItemLayoutProps &
    Pick<ProductItemProps, 'isInNarrowList'> & {
        forwardedRef: Ref<HTMLLIElement>;
    };

// On wide screens reviews and availability get their own columns; a narrow list (next to a side navigation)
// keeps them under the product name, otherwise the name column shrinks to a few characters
const wideScreenGridTwClass = 'xxl:w-full xxl:grid-cols-[88px_minmax(0,280px)_200px_minmax(240px,1fr)]';
const wideScreenLinkTwClass = 'xxl:col-end-5';
const wideScreenAvailabilityTwClass = 'xxl:col-start-4';
const wideScreenReviewsTwClass = 'xxl:col-start-3 xxl:row-start-1 xxl:row-end-6 xxl:mt-0 xxl:self-center';

const preventProductActionTextSelection = (event: MouseEvent<HTMLDivElement>) => {
    if (event.target instanceof HTMLInputElement) {
        return;
    }

    event.preventDefault();
    window.getSelection()?.removeAllRanges();
};

export const ProductListItemListView: FC<ProductListItemListViewProps> = ({
    allowKeyboardFocus,
    className,
    currentCart,
    forwardedRef,
    gtmMessageOrigin,
    gtmProductListName,
    highlightBadgeText,
    isProductInComparison,
    isProductInWishlist,
    isComparisonVariantSelection,
    isWishlistVariantSelection,
    isInNarrowList = false,
    listIndex,
    onProductClick,
    product,
    shouldShowProductActionSkeleton,
    toggleProductInComparison,
    toggleProductInWishlist,
    visibleItemsConfig,
}) => {
    const { t } = useTranslation();
    const { availabilityDescriptionId, priceDescriptionId, productLinkAriaDescribedBy } =
        useProductListItemLinkDescription(product, visibleItemsConfig);
    const hasWideScreenColumns = !isInNarrowList;

    return (
        <li
            data-tid={TIDs.blocks_product_list_listeditem_ + product.catalogNumber}
            ref={forwardedRef}
            className={twMergeCustom(
                'group border-background-more bg-background-more relative grid gap-2 rounded-xl border p-3 text-left transition-[box-shadow,border-color,background-color,color] duration-200 ease-out select-text pointer-fine:hover:shadow-[0_8px_18px_-12px_rgb(37_40_61/30%),0_2px_6px_-4px_rgb(37_40_61/16%)]',
                'hover:border-border-less hover:bg-background-default',
                'sm:p-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-center',
                highlightBadgeText && 'bg-primary-500/20 hover:border-primary-500',
                className,
            )}
        >
            {highlightBadgeText && (
                <div className="z-above absolute top-3 right-3 items-end">
                    <Flag type="highlight">{highlightBadgeText}</Flag>
                </div>
            )}

            <div
                className={twJoin(
                    'grid min-w-0 grid-cols-[80px_minmax(0,1fr)] grid-rows-[auto_auto_0_auto_auto_auto] content-center gap-x-3 rounded-md has-[.product-list-reviews]:grid-rows-[auto_auto_auto_auto_auto_auto] min-[1380px]:grid-cols-[88px_minmax(0,280px)_max-content] xl:w-fit xl:grid-cols-[88px_minmax(0,280px)_minmax(0,240px)]',
                    hasWideScreenColumns && wideScreenGridTwClass,
                )}
            >
                <ExtendedNextLink
                    data-pagination-item-link
                    preventRedirectOnTextSelection
                    className={twJoin(
                        'group/product-link text-text-default hover:text-text-default col-start-1 col-end-3 row-start-1 row-end-7 grid min-w-0 grid-cols-subgrid grid-rows-subgrid rounded-md no-underline hover:no-underline focus-visible:outline-hidden xl:col-end-4',
                        hasWideScreenColumns && wideScreenLinkTwClass,
                    )}
                    data-focus-color="preserve"
                    draggable={false}
                    href={product.slug}
                    tabIndex={allowKeyboardFocus ? 0 : -1}
                    title={t('Go to product page')}
                    type={product.isMainVariant ? 'productMainVariant' : 'product'}
                    aria-label={t('Go to product page of {{ productName }}', {
                        ns: 'accessibility',
                        productName: product.fullName,
                    })}
                    aria-describedby={productLinkAriaDescribedBy}
                    onMouseUp={onProductClick}
                >
                    <div className="col-start-1 row-start-1 row-end-6 flex items-center justify-center xl:relative xl:block xl:min-h-0">
                        <div className="flex w-full items-center justify-center xl:absolute xl:inset-0">
                            <ProductListItemImage
                                product={product}
                                size="extraSmall"
                                visibleItemsConfig={{ ...visibleItemsConfig, discount: false, flags: false }}
                            />
                        </div>
                    </div>

                    <div className="col-start-2 row-start-1 min-w-0 empty:hidden xl:max-w-70">
                        <ProductFlags
                            flags={product.flags}
                            percentageDiscount={product.price.percentageDiscount}
                            variant="list"
                            visibleItemsConfig={visibleItemsConfig}
                        />
                    </div>

                    <h3 className="font-secondary group-hover:text-text-default col-start-2 row-start-2 mt-1.5 overflow-hidden text-sm font-semibold wrap-break-word group-hover:underline xl:max-w-70">
                        <span className="group-focus-visible/product-link:text-text-default! -mx-1 rounded-sm box-decoration-clone px-1 group-focus-visible/product-link:bg-orange-500">
                            {product.fullName}
                        </span>
                    </h3>

                    {product.__typename === 'MainVariant' && (
                        <div className="bg-background-default font-secondary group-hover:text-text-default col-start-2 row-start-5 mt-1 flex w-fit items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs whitespace-nowrap">
                            <VariantIcon className="text-text-accent size-3" />
                            {product.variantsCount} {t('variants count', { count: product.variantsCount })}
                        </div>
                    )}

                    {visibleItemsConfig.storeAvailability && !product.isSellingDenied && (
                        <ProductAvailability
                            id={availabilityDescriptionId}
                            availability={product.availability}
                            availableStoresCount={product.availableStoresCount}
                            isPersonalPickupOnly={product.isPersonalPickupOnly}
                            className={twJoin(
                                'col-span-2 row-start-6 mt-2 min-h-0 text-sm leading-5 min-[1380px]:max-w-none min-[1380px]:whitespace-nowrap xl:col-span-1 xl:col-start-3 xl:row-start-1 xl:row-end-6 xl:mt-0 xl:max-w-70 xl:self-center xl:justify-self-start',
                                hasWideScreenColumns && wideScreenAvailabilityTwClass,
                            )}
                            isInquiryType={product.isInquiryType}
                        />
                    )}
                </ExtendedNextLink>

                <SelectableCode
                    className="z-above relative col-start-2 row-start-4 mt-1.5 w-fit text-xs"
                    label={t('Code')}
                    value={product.catalogNumber}
                    tabIndex={allowKeyboardFocus ? 0 : -1}
                />

                {visibleItemsConfig.reviews && (
                    <ProductListReviewsSummaryLink
                        allowKeyboardFocus={allowKeyboardFocus}
                        className={twJoin(
                            'product-list-reviews z-above relative col-start-2 row-start-3 mt-1.5 min-w-0',
                            hasWideScreenColumns && wideScreenReviewsTwClass,
                        )}
                        product={product}
                    />
                )}
            </div>

            <div className="flex min-w-0 flex-col items-stretch gap-2 sm:flex-row sm:items-end sm:justify-between md:flex-col md:items-end md:justify-center">
                {visibleItemsConfig.price && !(product.isMainVariant && product.isSellingDenied) && (
                    <ProductPrice
                        id={priceDescriptionId}
                        className="justify-end text-right"
                        isPriceFromVisible={visibleItemsConfig.priceFromWord}
                        productPrice={product.price}
                        textPriceSize="lg"
                    />
                )}

                <div
                    className="ml-auto flex flex-wrap items-center justify-end gap-2"
                    onMouseDownCapture={preventProductActionTextSelection}
                >
                    {visibleItemsConfig.productListButtons && (
                        <div className="flex shrink-0 items-center">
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
                        </div>
                    )}

                    {visibleItemsConfig.addToCart && (
                        <ProductListItemAddToCart
                            allowKeyboardFocus={allowKeyboardFocus}
                            buttonSize="medium"
                            currentCart={currentCart}
                            gtmMessageOrigin={gtmMessageOrigin}
                            gtmProductListName={gtmProductListName}
                            listIndex={listIndex}
                            product={product}
                            productActionClassName="w-40 shrink-0 sm:w-44"
                            shouldShowProductActionSkeleton={shouldShowProductActionSkeleton}
                            skeletonClassName="h-9 w-40 shrink-0 sm:w-44"
                        />
                    )}
                </div>
            </div>
        </li>
    );
};
