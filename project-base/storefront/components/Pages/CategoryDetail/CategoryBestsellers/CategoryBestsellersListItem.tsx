import { ExtendedNextLink } from 'components/Basic/ExtendedNextLink/ExtendedNextLink';
import { ProductAvailability } from 'components/Blocks/Product/ProductAvailability';
import { ProductFlags } from 'components/Blocks/Product/ProductFlags';
import { ProductPrice } from 'components/Blocks/Product/ProductPrice';
import { ProductListItemImage } from 'components/Blocks/Product/ProductsList/ProductListItemImage';
import { useProductListItemLinkDescription } from 'components/Blocks/Product/ProductsList/useProductListItemLinkDescription';
import { ProductListReviewsSummaryLink } from 'components/Blocks/ProductReviews/ProductListReviewsSummaryLink';
import { useAuthorization } from 'components/providers/AuthorizationProvider';
import { useDomainConfig } from 'components/providers/DomainConfigProvider';
import { TIDs } from 'cypress/tids';
import { TypeCategoryBestsellerFragment } from 'graphql/requests/categories/fragments/CategoryBestsellerFragment.generated';
import { GtmProductListNameType } from 'gtm/enums/GtmProductListNameType';
import { onGtmProductClickEventHandler } from 'gtm/handlers/onGtmProductClickEventHandler';

type CategoryBestsellersListItemProps = {
    product: TypeCategoryBestsellerFragment;
    gtmProductListName: GtmProductListNameType;
    listIndex: number;
};

export const CategoryBestsellersListItem: FC<CategoryBestsellersListItemProps> = ({
    product,
    gtmProductListName,
    listIndex,
}) => {
    const { url } = useDomainConfig();
    const { canSeePrices } = useAuthorization();
    const { availabilityDescriptionId, priceDescriptionId, productLinkAriaDescribedBy } =
        useProductListItemLinkDescription(product, { price: true, storeAvailability: true });

    const productUrl = (product.__typename === 'Variant' && product.mainVariant?.slug) || product.slug;

    const productLinkType = product.__typename === 'RegularProduct' ? 'product' : 'productMainVariant';

    return (
        <div className="group xxl:grid-cols-[80px_minmax(0,280px)_200px_minmax(240px,1fr)_auto] hover:bg-background-default relative grid grid-cols-[80px_minmax(0,1fr)] grid-rows-[1fr_auto_auto_0_1fr_auto_auto] gap-x-5 rounded-md p-3 transition-colors has-[.product-list-reviews]:grid-rows-[1fr_auto_auto_auto_1fr_auto_auto] md:grid-cols-[80px_minmax(0,1fr)_minmax(0,1fr)_auto]">
            <ExtendedNextLink
                preventRedirectOnTextSelection
                className="group/product-link xxl:col-end-6 text-text-default hover:text-text-default col-start-1 col-end-3 row-start-1 row-end-8 grid min-w-0 grid-cols-subgrid grid-rows-subgrid rounded-md no-underline hover:no-underline focus-visible:outline-hidden md:col-end-5"
                data-focus-color="preserve"
                draggable={false}
                href={productUrl}
                type={productLinkType}
                aria-describedby={productLinkAriaDescribedBy}
                onMouseUp={() =>
                    onGtmProductClickEventHandler(product, gtmProductListName, listIndex, url, !canSeePrices)
                }
            >
                <div aria-hidden="true" className="col-start-1 row-start-1 row-end-6 flex w-20 shrink-0 items-center">
                    <ProductListItemImage
                        product={product}
                        size="extraSmall"
                        tid={TIDs.category_bestseller_image}
                        visibleItemsConfig={{ flags: false }}
                    />
                </div>

                <div aria-hidden="true" className="col-start-2 row-start-2 min-w-0 empty:hidden xl:max-w-80">
                    <ProductFlags
                        flags={product.flags}
                        percentageDiscount={product.price.percentageDiscount}
                        variant="list"
                    />
                </div>

                <h3 className="font-secondary group-hover:text-text-default col-start-2 row-start-3 mt-1.5 overflow-hidden text-sm font-semibold wrap-break-word group-hover:underline xl:max-w-80">
                    <span className="group-focus-visible/product-link:text-text-default! -mx-1 rounded-sm box-decoration-clone px-1 group-focus-visible/product-link:bg-orange-500">
                        {product.fullName}
                    </span>
                </h3>

                <ProductAvailability
                    ariaHidden
                    id={availabilityDescriptionId}
                    availability={product.availability}
                    availableStoresCount={product.availableStoresCount}
                    isPersonalPickupOnly={product.isPersonalPickupOnly}
                    className="xxl:col-start-4 col-start-2 row-start-6 mt-2.5 min-[1380px]:whitespace-nowrap md:col-start-3 md:row-start-1 md:row-end-6 md:mt-0 md:self-center md:justify-self-start"
                    isInquiryType={product.isInquiryType}
                />

                <ProductPrice
                    ariaHidden
                    id={priceDescriptionId}
                    className="xxl:col-start-5 col-start-2 row-start-7 mt-2.5 md:col-start-4 md:row-start-1 md:row-end-6 md:mt-0 md:flex-col md:items-end md:self-center"
                    productPrice={product.price}
                />
            </ExtendedNextLink>

            <ProductListReviewsSummaryLink
                className="product-list-reviews z-above xxl:col-start-3 xxl:row-start-1 xxl:row-end-6 xxl:mt-0 xxl:self-center relative col-start-2 row-start-4 mt-1.5 min-w-0"
                linkType={productLinkType}
                product={product}
                productUrl={productUrl}
            />
        </div>
    );
};
