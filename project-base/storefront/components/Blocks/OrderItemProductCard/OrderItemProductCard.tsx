import { Image } from 'components/Basic/Image/Image';
import {
    AdditionalServiceSummaryLine,
    AdditionalServiceSummaryList,
} from 'components/Blocks/Product/AdditionalServices/AdditionalServiceSummaryList';
import { CartItemPartialAvailability } from 'components/Blocks/Product/CartItemPartialAvailability';
import { ProductAvailability } from 'components/Blocks/Product/ProductAvailability';
import { TIDs } from 'cypress/tids';
import { TypeCartItemFragment } from 'graphql/requests/cart/fragments/CartItemFragment.generated';
import { TypeImageFragment } from 'graphql/requests/images/fragments/ImageFragment.generated';
import { ComponentProps, ReactNode } from 'react';
import { isCartItemPartiallyAvailable } from 'utils/cart/isCartItemPartiallyAvailable';
import { generateProductImageAlt } from 'utils/productAltText';
import { OrderItemProductPrice } from './OrderItemProductPrice';

type OrderItemProductCardProps = {
    mainImage?: TypeImageFragment | null;
    fullName: string;
    categoryName?: string;
    quantity: number;
    freeQuantity: number | null;
    unit: string | null;
    price: ComponentProps<typeof OrderItemProductPrice>['productPrice'];
    gifts?: ReactNode;
    product?: TypeCartItemFragment['product'];
    additionalServices?: AdditionalServiceSummaryLine[];
    areAdditionalServicePricesHighlighted?: boolean;
};

export const OrderItemProductCard: FC<OrderItemProductCardProps> = ({
    mainImage,
    fullName,
    categoryName,
    quantity,
    freeQuantity,
    unit,
    price,
    gifts,
    product,
    additionalServices,
    areAdditionalServicePricesHighlighted,
}) => {
    return (
        <li className="rounded-card bg-background-more font-secondary flex flex-col gap-1 p-4">
            <div className="flex items-center gap-2.5">
                <div
                    className="flex size-20 shrink-0 items-center justify-center"
                    data-tid={TIDs.order_summary_cart_item_image}
                >
                    <Image
                        alt={generateProductImageAlt(fullName, categoryName, mainImage?.name)}
                        className="size-auto max-h-20 max-w-20 mix-blend-multiply"
                        height={80}
                        src={mainImage?.url}
                        width={80}
                    />
                </div>

                <div className="flex min-w-0 flex-1 items-center justify-between gap-2.5">
                    <div className="flex flex-col gap-0.5">
                        <span className="wrap-break-words max-w-44 text-sm font-semibold">{fullName}</span>
                        {product !== undefined &&
                            (isCartItemPartiallyAvailable(product, quantity) ? (
                                <CartItemPartialAvailability
                                    className="text-xs font-semibold"
                                    expectedRestockingDate={product.expectedRestockingDate}
                                    stockQuantity={product.stockQuantity ?? 0}
                                    unitName={unit ?? ''}
                                />
                            ) : (
                                <ProductAvailability
                                    availability={product.availability}
                                    availableStoresCount={null}
                                    displayMode="compact"
                                    isInquiryType={false}
                                />
                            ))}
                    </div>

                    <span className="text-sm font-semibold whitespace-nowrap">
                        {quantity} {unit}
                    </span>
                </div>
            </div>

            <OrderItemProductPrice freeQuantity={freeQuantity} productPrice={price} quantity={quantity} unit={unit} />

            {gifts && <ul className="border-border-less mt-3 border-t pt-3">{gifts}</ul>}

            {additionalServices && (
                <AdditionalServiceSummaryList
                    className={gifts ? 'mt-5' : 'border-border-less mt-2.5 border-t pt-2.5'}
                    isPriceHighlighted={areAdditionalServicePricesHighlighted}
                    services={additionalServices}
                    showHeading
                />
            )}
        </li>
    );
};
