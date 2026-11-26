import { ExtendedNextLink } from 'components/Basic/ExtendedNextLink/ExtendedNextLink';
import { Image } from 'components/Basic/Image/Image';
import { SelectableCode } from 'components/Basic/SelectableCode/SelectableCode';
import { OrderItemGiftCard } from 'components/Blocks/OrderItemGiftCard/OrderItemGiftCard';
import { AdditionalServices } from 'components/Blocks/Product/AdditionalServices/AdditionalServices';
import { DeferredRecommendedProducts } from 'components/Blocks/Product/DeferredRecommendedProducts';
import { Button } from 'components/Forms/Button/Button';
import { LinkButton } from 'components/Forms/Button/LinkButton';
import { Popup } from 'components/Layout/Popup/Popup';
import { VerticalStack } from 'components/Layout/VerticalStack/VerticalStack';
import { CartItemPrice } from 'components/Pages/Cart/CartItemPrice';
import { useDomainConfig } from 'components/providers/DomainConfigProvider';
import { TIDs } from 'cypress/tids';
import { TypeCartItemWithGiftsFragment } from 'graphql/requests/cart/fragments/CartItemWithGiftsFragment.generated';
import { TypeCartItemTypeEnum, TypeRecommendationType } from 'graphql/types';
import { GtmProductListNameType } from 'gtm/enums/GtmProductListNameType';
import { useSessionStore } from 'store/useSessionStore';
import { useCurrentCart } from 'utils/cart/useCurrentCart';
import { useProductAdditionalServices } from 'utils/cart/useProductAdditionalServices';
import { useFormatPrice } from 'utils/formatting/useFormatPrice';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { isPriceVisible, mapPriceForCalculations } from 'utils/mappers/price';
import { generateProductImageAlt } from 'utils/productAltText';
import { getInternationalizedStaticUrls } from 'utils/staticUrls/getInternationalizedStaticUrls';

type AddToCartPopupProps = {
    addedCartItem: TypeCartItemWithGiftsFragment;
    // Offered when the product was added from the variant selection, so more variants can be picked in a row
    onChooseAnotherVariant?: () => void;
};

export const AddToCartPopup: FC<AddToCartPopupProps> = ({
    addedCartItem: { product, quantity },
    onChooseAnotherVariant,
}) => {
    const { t } = useTranslation();
    const formatPrice = useFormatPrice();
    const { url, isLuigisBoxActive } = useDomainConfig();
    const [cartUrl] = getInternationalizedStaticUrls(['/cart'], url);
    const closePortalContent = useSessionStore((s) => s.closePortalContent);
    const { selectedServiceUuids, onToggleService, isSettingAdditionalServices, cartItemQuantity } =
        useProductAdditionalServices({
            productUuid: product.uuid,
            gtmProductListName: GtmProductListNameType.cart,
        });

    const { cart } = useCurrentCart();
    const addedProductItem = cart?.items.find(
        (item) => item.type === TypeCartItemTypeEnum.Product && item.product.uuid === product.uuid,
    );
    const addedGifts =
        cart?.items
            .filter(
                (item) =>
                    item.type === TypeCartItemTypeEnum.ProductGift &&
                    addedProductItem?.relatedItems.some((relatedItem) => relatedItem.uuid === item.uuid),
            )
            .map((cartItem) => ({ cartItem, relatedProductNames: [product.fullName] })) ?? [];

    const productUrl = (product.__typename === 'Variant' && product.mainVariant?.slug) || product.slug;

    const ariaDescription = t(
        'Great choice! We have added your item to the cart. You can now proceed to checkout or continue shopping.',
        { ns: 'accessibility' },
    );

    const handleClosePopup = () => {
        closePortalContent();
    };

    return (
        <Popup
            size="large"
            hideCloseButton={!onChooseAnotherVariant}
            ariaDescription={ariaDescription}
            className="vl:max-h-[85vh] max-h-[calc(100dvh-2rem)] overflow-hidden"
            contentClassName="-mx-6 -mb-6 min-h-0 overflow-y-auto px-6 vl:m-0 vl:px-0 vl:pb-2"
            title={t('Great choice! We have added your item to the cart')}
        >
            <VerticalStack gap={'xs'}>
                <section
                    aria-labelledby={`added-product-${product.uuid}-name`}
                    className="rounded-card bg-background-more vl:p-5 relative p-4"
                >
                    <div className="flex flex-row flex-wrap items-center gap-4 lg:flex-nowrap">
                        <div className="vl:flex-1 vl:basis-auto grid min-w-0 basis-full grid-cols-[80px_minmax(0,1fr)] grid-rows-[auto_auto] gap-x-2.5 gap-y-2">
                            <ExtendedNextLink
                                className="group/product-link text-text-default hover:text-text-default col-span-2 col-start-1 row-span-2 row-start-1 grid grid-cols-subgrid grid-rows-subgrid no-underline hover:no-underline focus-visible:outline-hidden"
                                data-focus-color="preserve"
                                href={productUrl}
                                type={product.__typename === 'RegularProduct' ? 'product' : 'productMainVariant'}
                                aria-label={t('Go to product page of {{ productName }}', {
                                    ns: 'accessibility',
                                    productName: product.fullName,
                                })}
                            >
                                <div
                                    className="vl:self-center col-start-1 row-span-2 row-start-1 flex size-20"
                                    data-tid={TIDs.add_to_cart_popup_image}
                                >
                                    <Image
                                        alt={generateProductImageAlt(
                                            product.fullName,
                                            product.mainCategory?.name,
                                            product.mainImage?.name,
                                        )}
                                        className="size-20 object-contain mix-blend-multiply"
                                        height={80}
                                        src={product.mainImage?.url}
                                        width={80}
                                    />
                                </div>

                                <h3
                                    className="font-secondary col-start-2 row-start-1 self-end text-sm font-semibold tracking-wide lg:text-sm"
                                    data-tid={TIDs.blocks_product_addtocartpopup_product_name}
                                    id={`added-product-${product.uuid}-name`}
                                >
                                    <span className="rounded-detail group-focus-visible/product-link:bg-focus-background group-focus-visible/product-link:text-text-default! -mx-1 box-decoration-clone px-1 group-hover/product-link:underline">
                                        {product.fullName}
                                    </span>
                                </h3>
                            </ExtendedNextLink>

                            <SelectableCode
                                className="z-above text-text-less relative col-start-2 row-start-2 w-fit self-start text-sm tracking-wide"
                                label={t('Code')}
                                value={product.catalogNumber}
                            />
                        </div>

                        <div className="vl:gap-6 flex flex-1 items-center justify-between gap-4 md:justify-end">
                            <div className="font-secondary">
                                <span className="font-semibold" data-tid={TIDs.add_to_cart_popup_quantity}>
                                    {quantity}
                                </span>
                                <span className="text-text-less text-sm">&nbsp;{product.unit.name}</span>
                            </div>

                            {isPriceVisible(product.price.priceWithVat) && (
                                <div className="vl:gap-6 flex flex-col items-end gap-y-1 sm:flex-row sm:items-center sm:gap-4">
                                    <div className="font-secondary whitespace-nowrap">
                                        <span className="font-semibold">{formatPrice(product.price.priceWithVat)}</span>
                                        <span className="text-text-less text-sm">&nbsp;/&nbsp;{product.unit.name}</span>
                                    </div>

                                    <CartItemPrice
                                        freeQuantity={0}
                                        productPrice={product.price}
                                        quantity={quantity}
                                        className="vl:w-auto"
                                    />
                                </div>
                            )}
                        </div>
                    </div>

                    {addedGifts.length > 0 && (
                        <ul className="border-border-less vl:pl-22.5 mt-4 flex flex-col gap-4 border-t pt-4">
                            {addedGifts.map(({ cartItem: gift, relatedProductNames }) => (
                                <OrderItemGiftCard
                                    key={gift.uuid}
                                    isNested
                                    isWide
                                    fullName={gift.product.fullName}
                                    categoryName={gift.product.mainCategory?.name}
                                    mainImage={gift.product.mainImage}
                                    quantity={gift.quantity}
                                    unit={gift.product.unit.name}
                                    unitPrice={gift.product.giftPrice.priceWithVat}
                                    totalPrice={
                                        isPriceVisible(gift.product.giftPrice.priceWithVat)
                                            ? String(
                                                  mapPriceForCalculations(gift.product.giftPrice.priceWithVat) *
                                                      gift.quantity,
                                              )
                                            : '***'
                                    }
                                    relatedProductNames={relatedProductNames}
                                />
                            ))}
                        </ul>
                    )}
                    <AdditionalServices
                        additionalServices={product.additionalServices}
                        className="vl:max-w-lg vl:pl-22.5 mt-2 w-full"
                        isDisabled={isSettingAdditionalServices}
                        quantity={cartItemQuantity}
                        selectedServiceUuids={selectedServiceUuids}
                        showSelectedServiceTotalPrice
                        tidDiscriminator={product.catalogNumber}
                        unitName={product.unit.name}
                        onToggleService={onToggleService}
                    />
                </section>

                <div className="vl:static vl:order-0 vl:mx-0 bg-background-default vl:px-0 vl:py-0 vl:shadow-none sticky bottom-0 z-10 order-last -mx-6 flex flex-col gap-3 px-6 pt-3 pb-6 shadow-[0_-4px_16px_rgba(0,0,0,0.1)] sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                    {onChooseAnotherVariant ? (
                        <Button
                            className="w-full sm:w-auto"
                            size="large"
                            variant="ghost"
                            onClick={onChooseAnotherVariant}
                        >
                            {t('Choose another variant')}
                        </Button>
                    ) : (
                        <Button
                            aria-label={t('Go back to shop', { ns: 'accessibility' })}
                            className="w-full sm:w-auto"
                            size="large"
                            variant="ghost"
                            onClick={handleClosePopup}
                        >
                            {t('Back to shop')}
                        </Button>
                    )}

                    <LinkButton
                        aria-label={t('Go to cart', { ns: 'accessibility' })}
                        className="w-full sm:w-auto"
                        href={cartUrl}
                        skeletonType="cart"
                        tid={TIDs.popup_go_to_cart_button}
                        size="large"
                    >
                        {t('Continue to cart')}
                    </LinkButton>
                </div>

                {isLuigisBoxActive && (
                    <DeferredRecommendedProducts
                        itemUuids={[product.uuid]}
                        recommendationType={TypeRecommendationType.BasketPopup}
                        render={(recommendedProductsContent) => (
                            <section>
                                <p className="h3 mb-3">{t('Recommended for you')}</p>
                                {recommendedProductsContent}
                            </section>
                        )}
                    />
                )}
            </VerticalStack>
        </Popup>
    );
};
