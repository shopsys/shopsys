import { Image } from 'components/Basic/Image/Image';
import { ProductAvailability } from 'components/Blocks/Product/ProductAvailability';
import { ProductPrice } from 'components/Blocks/Product/ProductPrice';
import { TIDs } from 'cypress/tids';
import { TypeProductDetailFragment } from 'graphql/requests/products/fragments/ProductDetailFragment.generated';
import { generateProductImageAlt } from 'utils/productAltText';
import { twMergeCustom } from 'utils/twMerge';
import { DeferredProductDetailAddToCart } from '../ProductDetailAddToCart/DeferredProductDetailAddToCart';

type ProductDetailStickyActionProps = {
    isVisible: boolean;
    placement: 'floating' | 'inline';
    product: TypeProductDetailFragment;
};

export const ProductDetailStickyAction = ({ isVisible, placement, product }: ProductDetailStickyActionProps) => {
    return (
        <div
            className={twMergeCustom(
                'vl:gap-3 xs:gap-2 flex min-w-0 items-center gap-1.5',
                placement === 'inline' && 'w-auto shrink-0',
                placement === 'floating' &&
                    'z-floatingAction rounded-card border-border-less bg-background-default fixed right-4 bottom-[calc(5rem+env(safe-area-inset-bottom))] left-4 mx-auto max-w-120 border p-2 shadow-[0_8px_24px_rgba(0,0,0,0.24)]',
                !isVisible && 'hidden',
            )}
            data-tid={TIDs.product_detail_sticky_action}
        >
            <Image
                alt={generateProductImageAlt(product.fullName, product.mainCategory?.name, product.images[0]?.name)}
                className="xs:size-10 size-9 shrink-0 object-contain"
                height={40}
                src={product.images[0]?.url}
                width={40}
            />

            <div className="vl:max-w-44 vl:flex-none min-w-0 flex-1">
                <p className="font-secondary truncate text-sm font-semibold">{product.fullName}</p>

                <div className="vl:block hidden">
                    <ProductAvailability
                        availability={product.availability}
                        availableStoresCount={null}
                        className="max-w-full text-xs [&>span]:truncate"
                        displayMode="compact"
                        isInquiryType={product.isInquiryType}
                    />
                </div>

                <div className="vl:hidden flex min-w-0 items-center gap-1.5">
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
                <DeferredProductDetailAddToCart
                    buttonSize="medium"
                    buttonTid={TIDs.product_detail_sticky_addtocart_button}
                    product={product}
                    spinboxId={`${product.uuid}-sticky-action`}
                />
            </div>
        </div>
    );
};
