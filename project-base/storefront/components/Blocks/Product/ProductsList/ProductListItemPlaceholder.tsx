import { ExtendedNextLink } from 'components/Basic/ExtendedNextLink/ExtendedNextLink';
import { ProductAvailability } from 'components/Blocks/Product/ProductAvailability';
import { ProductFlags } from 'components/Blocks/Product/ProductFlags';
import { ProductPrice } from 'components/Blocks/Product/ProductPrice';
import { ProductActionSkeleton } from 'components/Blocks/Skeleton/ProductActionSkeleton';
import { TypeListedProductFragment } from 'graphql/requests/products/fragments/ListedProductFragment.generated';
import { FunctionComponentProps } from 'types/globals';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { twMergeCustom } from 'utils/twMerge';
import { ProductItemProps } from './ProductListItem';
import { ProductListItemImage } from './ProductListItemImage';

type ProductListItemPlaceholderProps = {
    product: TypeListedProductFragment;
    productListViewMode?: ProductItemProps['productListViewMode'];
} & FunctionComponentProps;

export const ProductListItemPlaceholder: FC<ProductListItemPlaceholderProps> = ({
    product,
    className,
    productListViewMode = 'grid',
}) => {
    const { t } = useTranslation();

    if (productListViewMode === 'list') {
        return (
            <li
                className={twMergeCustom(
                    'group border-background-more bg-background-more relative grid gap-4 rounded-xl border p-3 text-left transition select-none',
                    'hover:border-border-less hover:bg-background',
                    'sm:p-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-center',
                    className,
                )}
            >
                <ExtendedNextLink
                    className="text-text-default hover:text-text-default grid min-w-0 grid-cols-[80px_minmax(0,1fr)] gap-3 rounded-xl no-underline hover:no-underline min-[1380px]:grid-cols-[88px_minmax(0,280px)_max-content] sm:gap-4 xl:w-fit xl:grid-cols-[88px_minmax(0,280px)_minmax(0,280px)] xl:items-center"
                    draggable={false}
                    href={product.slug}
                    type={product.isMainVariant ? 'productMainVariant' : 'product'}
                >
                    <div className="flex justify-center">
                        <ProductListItemImage isProductFlagsVisible={false} product={product} size="extraSmall" />
                    </div>

                    <div className="flex min-w-0 flex-col justify-center gap-1 xl:max-w-70">
                        <ProductFlags
                            flags={product.flags}
                            percentageDiscount={product.price.percentageDiscount}
                            variant="list"
                        />

                        <div className="font-secondary group-hover:text-text-default overflow-hidden text-sm font-semibold wrap-break-word group-hover:underline xl:max-w-70">
                            {product.fullName}
                        </div>

                        <div className="text-text-less text-xs">
                            {t('Code')}: {product.catalogNumber}
                        </div>
                    </div>

                    {!product.isSellingDenied && (
                        <ProductAvailability
                            availability={product.availability}
                            availableStoresCount={product.availableStoresCount}
                            isPersonalPickupOnly={product.isPersonalPickupOnly}
                            className="col-span-2 min-h-10 text-sm xl:col-span-1 xl:w-60 xl:justify-self-start"
                            isInquiryType={product.isInquiryType}
                        />
                    )}
                </ExtendedNextLink>

                <div className="flex min-w-0 flex-col items-end justify-center gap-2">
                    {!(product.isMainVariant && product.isSellingDenied) && (
                        <ProductPrice
                            isPriceFromVisible
                            className="justify-end text-right"
                            productPrice={product.price}
                            textPriceSize="lg"
                        />
                    )}

                    <ProductActionSkeleton
                        className="h-9 w-40 shrink-0 sm:w-44"
                        isWithAddToCart
                        isWithProductListButtons={false}
                    />
                </div>
            </li>
        );
    }

    return (
        <li
            className={twMergeCustom(
                'group border-background-more bg-background-more relative flex flex-col gap-2.5 rounded-xl border px-2.5 py-5 text-left transition select-none sm:px-5',
                'hover:border-border-less hover:bg-background',
                className,
            )}
        >
            <ExtendedNextLink
                className="text-text-default hover:text-text-default flex flex-col gap-2.5 no-underline select-none hover:no-underline"
                draggable={false}
                href={product.slug}
                type={product.isMainVariant ? 'productMainVariant' : 'product'}
            >
                <ProductListItemImage product={product} size="large" />

                <div className="font-secondary group-hover:text-text-default line-clamp-3 min-h-15 text-sm font-semibold group-hover:underline">
                    {product.fullName}
                </div>

                {!(product.isMainVariant && product.isSellingDenied) && (
                    <ProductPrice isPriceFromVisible className="min-h-6 sm:min-h-7" productPrice={product.price} />
                )}

                <ProductAvailability
                    availability={product.availability}
                    availableStoresCount={product.availableStoresCount}
                    isPersonalPickupOnly={product.isPersonalPickupOnly}
                    className="xs:min-h-15 min-h-10 sm:min-h-10"
                    isInquiryType={product.isInquiryType}
                />
            </ExtendedNextLink>

            <ProductActionSkeleton isWithAddToCart isWithProductListButtons={false} />
        </li>
    );
};
