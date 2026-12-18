import { Image } from 'components/Basic/Image/Image';
import { ProductAvailability } from 'components/Blocks/Product/ProductAvailability';
import { ProductPrice } from 'components/Blocks/Product/ProductPrice';
import { ProductDetailChooseVariantLink } from 'components/Pages/ProductDetail/ProductDetailChooseVariantLink';
import { TIDs } from 'cypress/tids';
import { TypeMainVariantDetailFragment } from 'graphql/requests/products/fragments/MainVariantDetailFragment.generated';
import { TypeProductDetailFragment } from 'graphql/requests/products/fragments/ProductDetailFragment.generated';
import { type Ref } from 'react';
import { generateProductImageAlt } from 'utils/productAltText';
import { twMergeCustom } from 'utils/twMerge';
import { DeferredProductDetailAddToCart } from '../ProductDetailAddToCart/DeferredProductDetailAddToCart';

type ProductDetailStickyActionProps = {
    isVisible: boolean;
    placement: 'floating' | 'inline';
    product: TypeProductDetailFragment | TypeMainVariantDetailFragment;
    ref?: Ref<HTMLDivElement>;
};

export const ProductDetailStickyAction = ({ isVisible, placement, product, ref }: ProductDetailStickyActionProps) => {
    return (
        <div
            ref={ref}
            className={twMergeCustom(
                'flex min-w-0 items-center gap-1.5 vl:gap-3 xs:gap-2',
                placement === 'inline' && 'w-auto shrink-0',
                placement === 'floating' &&
                    'fixed right-4 bottom-[calc(5rem+env(safe-area-inset-bottom))] left-4 z-floatingAction mx-auto max-w-120 rounded-xl border border-border-less bg-background-default p-2 shadow-[0_8px_24px_rgba(0,0,0,0.24)]',
                !isVisible && 'hidden',
            )}
            data-tid={TIDs.product_detail_sticky_action}
        >
            <Image
                alt={generateProductImageAlt(product.fullName, product.mainCategory?.name, product.images[0]?.name)}
                className="size-9 xs:size-10 shrink-0 object-contain"
                height={40}
                src={product.images[0]?.url}
                width={40}
            />

            <div className="min-w-0 vl:max-w-44 flex-1 vl:flex-none">
                <p className="truncate font-secondary font-semibold text-sm">{product.fullName}</p>

                <div className="vl:block hidden">
                    <ProductAvailability
                        availability={product.availability}
                        availableStoresCount={null}
                        className="max-w-full text-xs [&>span]:truncate"
                        displayMode="compact"
                        isInquiryType={product.isInquiryType}
                    />
                </div>

                <div className="flex vl:hidden min-w-0 items-center gap-1.5">
                    <ProductPrice
                        className="shrink-0 [&>*:not(:last-child)]:hidden"
                        productPrice={product.price}
                        textPriceSize="base"
                    />

                    {!product.isInquiryType && (
                        <ProductAvailability
                            availability={product.availability}
                            availableStoresCount={null}
                            className="min-w-0 text-xs [&>span]:truncate"
                            displayMode="compact"
                            isInquiryType={product.isInquiryType}
                        />
                    )}
                </div>
            </div>

            <ProductPrice className="vl:flex hidden shrink-0" productPrice={product.price} textPriceSize="base" />

            <div className="vl:w-40 w-36 shrink-0">
                {product.__typename === 'MainVariant' ? (
                    <ProductDetailChooseVariantLink />
                ) : (
                    <DeferredProductDetailAddToCart
                        buttonSize="large"
                        buttonTid={TIDs.product_detail_sticky_addtocart_button}
                        product={product}
                        spinboxId={`${product.uuid}-sticky-action`}
                    />
                )}
            </div>
        </div>
    );
};
