import { Image } from 'components/Basic/Image/Image';
import { AdditionalServices } from 'components/Blocks/Product/AdditionalServices/AdditionalServices';
import { ProductAction } from 'components/Blocks/Product/ProductAction';
import { ProductAvailability } from 'components/Blocks/Product/ProductAvailability';
import { ProductPrice } from 'components/Blocks/Product/ProductPrice';
import { TypeProductVariantsQuery } from 'graphql/requests/products/queries/ProductVariantsQuery.generated';
import { GtmMessageOriginType } from 'gtm/enums/GtmMessageOriginType';
import { GtmProductListNameType } from 'gtm/enums/GtmProductListNameType';
import { ReactNode } from 'react';
import { useProductAdditionalServices } from 'utils/cart/useProductAdditionalServices';
import { generateProductImageAlt } from 'utils/productAltText';
import { VARIANT_PURCHASE_CLASS_NAME, VARIANT_ROW_CLASS_NAME } from './productVariantsPopupStyles';

export type ProductVariantsPopupVariant = Extract<
    NonNullable<TypeProductVariantsQuery['product']>,
    { __typename: 'MainVariant' }
>['variants'][number];

type ProductVariantsPopupRowProps = {
    variant: ProductVariantsPopupVariant;
    gtmMessageOrigin: GtmMessageOriginType;
    gtmProductListName: GtmProductListNameType;
    listIndex: number;
    listActions: ReactNode;
    onChooseAnotherVariant: () => void;
};

export const ProductVariantsPopupRow: FC<ProductVariantsPopupRowProps> = ({
    variant,
    gtmMessageOrigin,
    gtmProductListName,
    listIndex,
    listActions,
    onChooseAnotherVariant,
}) => {
    const {
        selectedServiceUuids,
        isAddToCartFlowPending,
        updateIsAddToCartFlowPending,
        onToggleService,
        persistPendingServicesAfterAddToCart,
        isSettingAdditionalServices,
        cartItemQuantity,
    } = useProductAdditionalServices({ productUuid: variant.uuid, gtmProductListName });

    return (
        <ProductVariantsPopupRowLayout
            listActions={listActions}
            variant={variant}
            action={
                <ProductAction
                    gtmMessageOrigin={gtmMessageOrigin}
                    gtmProductListName={gtmProductListName}
                    listIndex={listIndex}
                    product={variant}
                    onAddToCartFlowStateChange={updateIsAddToCartFlowPending}
                    onChooseAnotherVariant={onChooseAnotherVariant}
                    onProductAddedToCart={(addedCartItem) => persistPendingServicesAfterAddToCart(addedCartItem.uuid)}
                />
            }
        >
            <AdditionalServices
                additionalServices={variant.additionalServices}
                className="col-span-2 pt-3 md:col-start-2"
                isDisabled={isAddToCartFlowPending || isSettingAdditionalServices}
                quantity={cartItemQuantity}
                selectedServiceUuids={selectedServiceUuids}
                tidDiscriminator={variant.catalogNumber}
                unitName={variant.unit.name}
                showSelectedServiceTotalPrice
                onToggleService={onToggleService}
            />
        </ProductVariantsPopupRowLayout>
    );
};

type ProductVariantsPopupRowLayoutProps = {
    variant: ProductVariantsPopupVariant;
    action: ReactNode;
    listActions: ReactNode;
};

const ProductVariantsPopupRowLayout: FC<ProductVariantsPopupRowLayoutProps> = ({
    variant,
    action,
    listActions,
    children,
}) => {
    return (
        <li className={VARIANT_ROW_CLASS_NAME} data-variant-uuid={variant.uuid}>
            <div className="size-16 self-start sm:size-20 md:self-center">
                <Image
                    height={80}
                    width={80}
                    alt={generateProductImageAlt(variant.fullName, variant.mainCategory?.name, variant.mainImage?.name)}
                    className="size-16 object-contain mix-blend-multiply sm:size-20"
                    sizes="(min-width: 480px) 80px, 64px"
                    src={variant.mainImage?.url}
                />
            </div>

            <div className="flex min-w-0 flex-1 flex-col gap-2">
                <h3 className="font-default font-product-name text-sm wrap-break-word">{variant.fullName}</h3>
                <ProductAvailability
                    availability={variant.availability}
                    availableStoresCount={variant.availableStoresCount}
                    isInquiryType={variant.isInquiryType}
                    isPersonalPickupOnly={variant.isPersonalPickupOnly}
                />
            </div>

            <div className={VARIANT_PURCHASE_CLASS_NAME}>
                <ProductPrice
                    className="tabular-nums md:justify-end"
                    productPrice={variant.price}
                    textPriceSize="base"
                />
                <div className="flex items-center justify-end gap-2">
                    <div className="flex shrink-0 items-center">{listActions}</div>
                    <div
                        className="flex min-w-0 flex-1 flex-col gap-2 sm:w-44 sm:flex-none"
                        data-variant-purchase-action
                    >
                        {action}
                    </div>
                </div>
            </div>
            {children}
        </li>
    );
};
