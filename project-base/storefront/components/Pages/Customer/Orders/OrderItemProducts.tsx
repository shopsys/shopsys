import { ExtendedNextLink } from 'components/Basic/ExtendedNextLink/ExtendedNextLink';
import { CustomerRecordProductImage, CustomerRecordRowInfo } from 'components/Pages/Customer/CustomerRecordElements';
import { TIDs } from 'cypress/tids';
import { TypeOrderItemFragment } from 'graphql/requests/orders/fragments/OrderItemFragment.generated';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { generateProductImageAlt } from 'utils/productAltText';

type OrderItemProductsProps = {
    items: TypeOrderItemFragment[];
    orderLink: {
        pathname: string;
        query: {
            orderNumber: string;
        };
    };
};

export const OrderItemProducts = ({ items, orderLink }: OrderItemProductsProps) => {
    const { t } = useTranslation();

    return (
        <CustomerRecordRowInfo title={t('Products')}>
            <div className="flex flex-wrap gap-3">
                {items.slice(0, 4).map((item) => (
                    <CustomerRecordProductImage
                        key={item.uuid}
                        image={item.product?.mainImage?.url}
                        imageAlt={generateProductImageAlt(
                            item.product?.fullName ?? item.name,
                            item.product?.mainCategory?.name,
                            item.product?.mainImage?.name,
                        )}
                        isVisible={item.product?.isVisible}
                        link={item.product?.link}
                        quantity={item.quantity}
                        tid={TIDs.order_list_product_image}
                        tooltipLabel={item.name}
                    />
                ))}

                {items.length > 4 && (
                    <ExtendedNextLink
                        className="flex size-16 items-center justify-center rounded-control border border-transparent bg-background-default p-2 no-underline transition-colors hover:border-border-less"
                        href={orderLink}
                        type="orderDetail"
                    >
                        {t('Next')}
                    </ExtendedNextLink>
                )}
            </div>
        </CustomerRecordRowInfo>
    );
};
