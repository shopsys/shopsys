import { ProductMetadata } from 'components/Basic/Head/ProductMetadata';
import { DeliveryOptionsLink } from 'components/Blocks/Popup/DeliveryOptionsPopup/DeliveryOptionsLink';
import { DeferredRecommendedProducts } from 'components/Blocks/Product/DeferredRecommendedProducts';
import { DeferredLastVisitedProducts } from 'components/Blocks/Product/LastVisitedProducts/DeferredLastVisitedProducts';
import { useLastVisitedProductView } from 'components/Blocks/Product/LastVisitedProducts/lastVisitedProductsUtils';
import { ProductEmailDeliveryInfo } from 'components/Blocks/Product/ProductEmailDeliveryInfo';
import { ProductGift } from 'components/Blocks/Product/ProductGift';
import { WatchDogButton } from 'components/Blocks/Product/Watchdog/WatchDogButton';
import { useOpenReviewPopupFromUrl } from 'components/Blocks/ProductReviews/useOpenReviewPopupFromUrl';
import { VerticalStack } from 'components/Layout/VerticalStack/VerticalStack';
import { Webline } from 'components/Layout/Webline/Webline';
import { useAuthorization } from 'components/providers/AuthorizationProvider';
import { useDomainConfig } from 'components/providers/DomainConfigProvider';
import { ProductAdditionalServicesSelectionProvider } from 'components/providers/ProductAdditionalServicesSelectionProvider';
import { TypeProductDetailFragment } from 'graphql/requests/products/fragments/ProductDetailFragment.generated';
import { TypeProductTypeEnum, TypeRecommendationType } from 'graphql/types';
import { useGtmFriendlyPageReadyEvent } from 'gtm/factories/useGtmFriendlyPageReadyEvent';
import { useGtmPageReadyEvent } from 'gtm/utils/pageReadyEvents/useGtmPageReadyEvent';
import { useGtmProductDetailViewEvent } from 'gtm/utils/pageReadyEvents/useGtmProductDetailViewEvent';
import { useRouter } from 'next/router';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { getUrlWithoutGetParameters } from 'utils/parsing/getUrlWithoutGetParameters';
import { isProductSellable } from 'utils/product/isProductSellable';
import { showProductDeliveryOptionsPopup } from 'utils/product/showProductDeliveryOptionsPopup';
import { showWatchdogButton } from 'utils/product/showWatchdogButton';
import { DeferredProductDetailAccessories } from './ProductDetailAccessories/DeferredProductDetailAccessories';
import { ProductDetailAdditionalServices } from './ProductDetailAdditionalServices';
import { DeferredProductDetailAddToCart } from './ProductDetailAddToCart/DeferredProductDetailAddToCart';
import { ProductDetailAvailability } from './ProductDetailAvailability';
import { ProductDetailHeading } from './ProductDetailElements';
import { ProductDetailGallery } from './ProductDetailGallery';
import { ProductDetailInfo } from './ProductDetailInfo';
import { ProductDetailPrice } from './ProductDetailPrice';
import { DeferredProductDetailSecondaryActions } from './ProductDetailSecondaryActions/DeferredProductDetailSecondaryActions';
import { ProductDetailSections } from './ProductDetailSections/ProductDetailSections';
import { ProductDetailUsps } from './ProductDetailUsps';

type ProductDetailContentProps = {
    product: TypeProductDetailFragment;
    isProductDetailFetching: boolean;
};

export const ProductDetailContent: FC<ProductDetailContentProps> = ({ product, isProductDetailFetching }) => {
    const { t } = useTranslation();
    const router = useRouter();

    const { isLuigisBoxActive } = useDomainConfig();
    const { canCreateOrder } = useAuthorization();

    const pageReadyEvent = useGtmFriendlyPageReadyEvent(product);
    useGtmPageReadyEvent(pageReadyEvent, isProductDetailFetching);
    useLastVisitedProductView(product.catalogNumber);
    useGtmProductDetailViewEvent(product, getUrlWithoutGetParameters(router.asPath), isProductDetailFetching);
    useOpenReviewPopupFromUrl(product.uuid, product.fullName);

    const isWatchdogButtonVisible = showWatchdogButton(product);
    const isPurchaseActionVisible =
        !product.isSellingDenied && (product.isInquiryType || !product.isCurrentlyOutOfStock);
    // a product that can be ordered keeps add to cart as the main action and the watchdog follows it, while for a
    // product that cannot be ordered the watchdog stands in for the purchase
    const isWatchdogButtonSecondary = isPurchaseActionVisible && canCreateOrder;
    const isDeliveryOptionsVisible = showProductDeliveryOptionsPopup(product);
    const isEmailDeliveryInfoVisible =
        isProductSellable(product) && product.productType === TypeProductTypeEnum.ElectronicGiftVoucher;

    return (
        <ProductAdditionalServicesSelectionProvider>
            <ProductMetadata product={product} />

            <VerticalStack gap="md">
                <Webline className="flex vl:grid vl:grid-cols-[3fr_2fr] vl:grid-rows-[auto_1fr] flex-col gap-6 vl:gap-y-2">
                    <div className="order-1 vl:col-start-2 vl:row-start-1 flex flex-col">
                        <ProductDetailHeading
                            heading={product.seo.h1}
                            name={product.name}
                            namePrefix={product.namePrefix}
                            nameSuffix={product.nameSuffix}
                        />
                    </div>

                    <div className="order-2 vl:col-start-1 vl:row-span-2 vl:row-start-1 min-w-0">
                        <ProductDetailGallery
                            categoryName={product.mainCategory?.name}
                            flags={product.flags}
                            images={product.images}
                            percentageDiscount={product.price.percentageDiscount}
                            productName={product.fullName}
                            videoIds={product.productVideos}
                        />
                    </div>

                    <div className="order-3 vl:col-start-2 vl:row-start-2 flex w-full flex-1 flex-col gap-5">
                        <ProductDetailInfo
                            brand={product.brand}
                            catalogNumber={product.catalogNumber}
                            reviewsSummary={product.reviewsSummary}
                            shortDescription={product.shortDescription}
                        />

                        {product.usps.length > 0 && <ProductDetailUsps usps={product.usps} />}

                        <div className="flex min-w-0 flex-col gap-6 rounded-surface bg-background-more p-4 sm:p-5">
                            <div className="flex flex-col gap-2">
                                <ProductDetailPrice productPrice={product.price} />
                                <ProductDetailAvailability product={product} />
                            </div>

                            {(isWatchdogButtonVisible || isPurchaseActionVisible) && (
                                <div className="flex w-full min-w-0 max-w-80 flex-col gap-3">
                                    {isPurchaseActionVisible && (
                                        <DeferredProductDetailAddToCart isFullWidth product={product} />
                                    )}

                                    {isWatchdogButtonVisible && (
                                        <WatchDogButton
                                            className="w-full text-balance"
                                            product={product}
                                            variant={isWatchdogButtonSecondary ? 'secondary' : 'primary'}
                                        />
                                    )}
                                </div>
                            )}

                            <ProductGift gifts={product.gifts} />

                            <ProductDetailAdditionalServices product={product} />

                            {isDeliveryOptionsVisible && (
                                <DeliveryOptionsLink preselectedProductUuid={product.uuid} products={[product]} />
                            )}

                            {isEmailDeliveryInfoVisible && <ProductEmailDeliveryInfo />}
                        </div>

                        {product.promotionBuyQuantity !== null && product.promotionFreeQuantity !== null && (
                            <div className="flex flex-col gap-4 rounded-surface bg-background-more p-3 sm:p-6">
                                <div className="font-semibold text-sm text-text-accent">
                                    {t('Buy {{ count }} pieces', { count: product.promotionBuyQuantity })}{' '}
                                    {t('and receive {{ count }} pieces for free.', {
                                        count: product.promotionFreeQuantity,
                                    })}
                                </div>
                            </div>
                        )}
                        <div className="px-4 sm:px-5">
                            <DeferredProductDetailSecondaryActions product={product} />
                        </div>
                    </div>
                </Webline>

                <ProductDetailSections
                    description={product.description}
                    files={product.files}
                    initialProductReviews={product.reviews}
                    parameters={product.parameters}
                    product={product}
                    productFullName={product.fullName}
                    productUuid={product.uuid}
                    relatedProducts={product.relatedProducts}
                    reviewsTotalCount={product.reviewsSummary?.totalCount}
                />

                {isLuigisBoxActive && (
                    <DeferredRecommendedProducts
                        itemUuids={[product.uuid]}
                        recommendationType={TypeRecommendationType.ItemDetail}
                        render={(recommendedProductsContent) => (
                            <Webline>
                                <h2 className="h3 mb-3">{t('Recommended for you')}</h2>
                                {recommendedProductsContent}
                            </Webline>
                        )}
                    />
                )}

                <DeferredProductDetailAccessories accessories={product.accessories} />

                <DeferredLastVisitedProducts currentProductCatnum={product.catalogNumber} />
            </VerticalStack>
        </ProductAdditionalServicesSelectionProvider>
    );
};
