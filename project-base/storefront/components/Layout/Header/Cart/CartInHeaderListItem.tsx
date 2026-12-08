import { ExtendedNextLink } from 'components/Basic/ExtendedNextLink/ExtendedNextLink';
import { Image } from 'components/Basic/Image/Image';
import { PRODUCT_ROW_LINK_CLASS_NAME, PRODUCT_ROW_LINK_NAME_CLASS_NAME } from 'components/Basic/Link/linkUtils';
import { ShowMoreButton } from 'components/Basic/ShowMoreButton/ShowMoreButton';
import { OrderItemGiftCard } from 'components/Blocks/OrderItemGiftCard/OrderItemGiftCard';
import { AdditionalServiceSummaryList } from 'components/Blocks/Product/AdditionalServices/AdditionalServiceSummaryList';
import { CartItemQuantityControls } from 'components/Blocks/Product/CartItemQuantityControls';
import { RemoveCartItemButton } from 'components/Pages/Cart/RemoveCartItemButton';
import { TIDs } from 'cypress/tids';
import { TypeCartItemFragment } from 'graphql/requests/cart/fragments/CartItemFragment.generated';
import { TypeCartItemTypeEnum } from 'graphql/types';
import { GtmMessageOriginType } from 'gtm/enums/GtmMessageOriginType';
import { GtmProductListNameType } from 'gtm/enums/GtmProductListNameType';
import { MouseEventHandler, useState } from 'react';
import { twJoin } from 'tailwind-merge';
import { CartProductGift } from 'utils/cart/groupCartItemsWithGifts';
import { useFormatPrice } from 'utils/formatting/useFormatPrice';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { mapCartItemAdditionalServiceSummaryLines } from 'utils/mappers/additionalServices';
import { isPriceVisible, mapPriceForCalculations } from 'utils/mappers/price';
import { generateProductImageAlt } from 'utils/productAltText';

type CartInHeaderListItemProps = {
    cartItem: TypeCartItemFragment;
    listIndex: number;
    gifts?: CartProductGift[];
    onRemoveFromCart: MouseEventHandler<HTMLButtonElement>;
    isRemovingFromCart: boolean;
};

export const CartInHeaderListItem: FC<CartInHeaderListItemProps> = ({
    cartItem,
    cartItem: { product, uuid, quantity, type },
    listIndex,
    gifts = [],
    onRemoveFromCart,
    isRemovingFromCart,
}) => {
    const { t } = useTranslation();
    const formatPrice = useFormatPrice();
    const productSlug = product.__typename === 'Variant' ? product.mainVariant?.slug : product.slug;
    const hasProductDetailLink = productSlug !== undefined;
    const isProduct = type === TypeCartItemTypeEnum.Product;
    const isProductGift = type === TypeCartItemTypeEnum.ProductGift;
    const areAdditionalServicePricesVisible = cartItem.additionalServices.every((additionalService) =>
        isPriceVisible(additionalService.price.priceWithVat),
    );
    const additionalServicesTotalPrice = cartItem.additionalServices.reduce(
        (total, additionalService) => total + mapPriceForCalculations(additionalService.price.priceWithVat) * quantity,
        0,
    );
    const hasAdditionalServices = isProduct && cartItem.additionalServices.length > 0;
    const productLinePrice =
        mapPriceForCalculations(product.price.priceWithVat) * quantity +
        (areAdditionalServicePricesVisible ? additionalServicesTotalPrice : 0);

    const [areAdditionalServicesShown, setAreAdditionalServicesShown] = useState(false);

    const additionalServicesToggle = hasAdditionalServices ? (
        <ShowMoreButton
            className="text-left"
            isExpanded={areAdditionalServicesShown}
            onClick={() => setAreAdditionalServicesShown((isShown) => !isShown)}
        >
            {t('+ {{ count }} additional services', { count: cartItem.additionalServices.length })}
        </ShowMoreButton>
    ) : null;

    const renderGift = (gift: TypeCartItemFragment, relatedProductNames?: string[], isNested = false) => (
        <OrderItemGiftCard
            key={gift.uuid}
            isQuantityInPriceRow
            isNested={isNested}
            className={
                isNested
                    ? undefined
                    : 'rounded-none border-border-less border-b bg-transparent px-0 py-4 first:pt-0 last:border-b-0'
            }
            fullName={gift.product.fullName}
            categoryName={gift.product.mainCategory?.name}
            mainImage={gift.product.mainImage}
            imageTid={TIDs.header_cart_list_item_image}
            quantity={gift.quantity}
            relatedProductNames={relatedProductNames}
            tid={TIDs.header_cart_list_item_ + gift.product.catalogNumber}
            unit={gift.product.unit.name}
            unitPrice={gift.product.giftPrice.priceWithVat}
            totalPrice={
                isPriceVisible(gift.product.giftPrice.priceWithVat)
                    ? String(mapPriceForCalculations(gift.product.giftPrice.priceWithVat) * gift.quantity)
                    : '***'
            }
        />
    );

    if (isProductGift) {
        return renderGift(cartItem);
    }

    return (
        <li
            key={uuid}
            data-tid={TIDs.header_cart_list_item_ + product.catalogNumber}
            className="relative flex h-auto w-full flex-col items-center gap-x-6 gap-y-2 border-border-less border-b py-4 first:pt-0 last:border-b-0"
        >
            <div className="relative flex min-h-20 w-full flex-row items-center gap-x-6">
                {hasProductDetailLink ? (
                    <div className="flex min-w-0 flex-1 flex-col items-start gap-1">
                        <ExtendedNextLink
                            className={twJoin(
                                PRODUCT_ROW_LINK_CLASS_NAME,
                                'flex w-full min-w-0 cursor-pointer items-center gap-x-6',
                            )}
                            data-focus-color="preserve"
                            href={productSlug}
                            type="product"
                            aria-label={t('Go to product page of {{ productName }}', {
                                ns: 'accessibility',
                                productName: product.fullName,
                            })}
                        >
                            <div
                                className="flex w-20 shrink-0 items-center justify-center"
                                data-tid={TIDs.header_cart_list_item_image}
                            >
                                <Image
                                    alt={generateProductImageAlt(
                                        product.fullName,
                                        product.mainCategory?.name,
                                        product.mainImage?.name,
                                    )}
                                    className="size-20 object-contain"
                                    height={80}
                                    src={product.mainImage?.url}
                                    width={80}
                                />
                            </div>

                            <span className="min-w-0 flex-1 font-product-name text-sm">
                                <span className={PRODUCT_ROW_LINK_NAME_CLASS_NAME}>{product.fullName}</span>
                            </span>
                        </ExtendedNextLink>

                        <div className="pl-26">{additionalServicesToggle}</div>
                    </div>
                ) : (
                    <>
                        <div className="flex w-20 items-center justify-center">
                            <Image
                                alt={generateProductImageAlt(
                                    product.fullName,
                                    product.mainCategory?.name,
                                    product.mainImage?.name,
                                )}
                                className="size-20 object-contain"
                                height={80}
                                src={product.mainImage?.url}
                                width={80}
                            />
                        </div>

                        <div className="flex flex-1 flex-col items-start gap-1">
                            <span className="font-product-name text-sm text-text-default">{product.fullName}</span>

                            {additionalServicesToggle}
                        </div>
                    </>
                )}

                {!isProductGift && (
                    <RemoveCartItemButton
                        ariaLabel={t('Remove from cart product {{ productName }}', {
                            ns: 'accessibility',
                            productName: product.fullName,
                        })}
                        className="cursor-pointer text-icon-less hover:text-icon-default"
                        disabled={isRemovingFromCart}
                        title={t('Remove from cart')}
                        onRemoveFromCart={onRemoveFromCart}
                    />
                )}
            </div>

            {hasAdditionalServices && areAdditionalServicesShown && (
                <div className="flex w-full flex-col gap-2">
                    <div className="flex items-center justify-between gap-2 text-sm text-text-less">
                        <span>{t('Product')}</span>
                        {isPriceVisible(product.price.priceWithVat) && (
                            <span className="whitespace-nowrap">
                                {formatPrice(mapPriceForCalculations(product.price.priceWithVat) * quantity)}
                            </span>
                        )}
                    </div>

                    <AdditionalServiceSummaryList
                        showDeliveryDaysExtension
                        services={mapCartItemAdditionalServiceSummaryLines(
                            cartItem.additionalServices,
                            quantity,
                            product.unit.name,
                            formatPrice,
                        )}
                    />
                </div>
            )}

            <div className="flex w-full flex-row items-center justify-between gap-x-2">
                {isProduct ? (
                    <div className="w-40">
                        <CartItemQuantityControls
                            cartItem={cartItem}
                            gtmMessageOrigin={GtmMessageOriginType.cart}
                            gtmProductListName={GtmProductListNameType.cart}
                            listIndex={listIndex}
                            size="small"
                        />
                    </div>
                ) : (
                    <div className="text-sm">{`${quantity} ${product.unit.name}`}</div>
                )}

                {isProduct && isPriceVisible(product.price.priceWithVat) && (
                    <div className="wrap-break-word w-28 text-right font-price text-price-default tabular-nums">
                        {formatPrice(productLinePrice)}
                    </div>
                )}
            </div>
            {gifts.length > 0 && (
                <ul className="mt-3 flex w-full flex-col gap-4 border-border-less border-t pt-3">
                    {gifts.map(
                        (gift) =>
                            gift.state === 'added' &&
                            renderGift(
                                gift.cartItem,
                                gift.relatedProducts.map((product) => product.fullName),
                                true,
                            ),
                    )}
                </ul>
            )}
        </li>
    );
};
