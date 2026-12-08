import { ExtendedNextLink } from 'components/Basic/ExtendedNextLink/ExtendedNextLink';
import { Image } from 'components/Basic/Image/Image';
import { PRODUCT_ROW_LINK_CLASS_NAME, PRODUCT_ROW_LINK_NAME_CLASS_NAME } from 'components/Basic/Link/linkUtils';
import { Button } from 'components/Forms/Button/Button';
import { useDomainConfig } from 'components/providers/DomainConfigProvider';
import { TIDs } from 'cypress/tids';
import { TypeComplaintOrderedItemFragment } from 'graphql/requests/complaints/fragments/ComplaintOrderedItemFragment.generated';
import dynamic from 'next/dynamic';
import { ReactNode } from 'react';
import { useSessionStore } from 'store/useSessionStore';
import { twJoin } from 'tailwind-merge';
import { useFormatDate } from 'utils/formatting/useFormatDate';
import { useFormatPrice } from 'utils/formatting/useFormatPrice';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { isPriceVisible } from 'utils/mappers/price';
import { generateProductImageAlt } from 'utils/productAltText';
import { getInternationalizedStaticUrls } from 'utils/staticUrls/getInternationalizedStaticUrls';
import { twMergeCustom } from 'utils/twMerge';

const CreateComplaintPopup = dynamic(
    () => import('components/Blocks/Popup/CreateComplaintPopup').then((component) => component.CreateComplaintPopup),
    {
        ssr: false,
    },
);

type OrderedItemProps = {
    orderedItem: TypeComplaintOrderedItemFragment;
};

export const OrderedItem: FC<OrderedItemProps> = ({ orderedItem }) => {
    const { t } = useTranslation();
    const formatPrice = useFormatPrice();
    const { formatDateAndTime } = useFormatDate();
    const { url } = useDomainConfig();
    const [customerOrderDetailUrl] = getInternationalizedStaticUrls(['/customer/order-detail'], url);
    const updatePortalContent = useSessionStore((s) => s.updatePortalContent);

    const openCreateComplaintPopup = (
        e: React.MouseEvent<HTMLButtonElement, MouseEvent>,
        orderUuid: string,
        orderItem: TypeComplaintOrderedItemFragment,
    ) => {
        e.stopPropagation();
        updatePortalContent(<CreateComplaintPopup orderItem={orderItem} orderUuid={orderUuid} />);
    };

    // the image is a part of the name link: above the name on mobile, next to the name and the order info on desktop
    const productIdentityContent = (
        <>
            <div className="vl:absolute vl:top-0 vl:left-0 flex size-20">
                <Image
                    priority
                    alt={generateProductImageAlt(
                        orderedItem.product?.fullName ?? orderedItem.name,
                        orderedItem.product?.mainCategory?.name,
                        orderedItem.product?.mainImage?.name,
                    )}
                    className="size-20 max-h-full object-contain mix-blend-multiply"
                    height={80}
                    src={orderedItem.product?.mainImage?.url}
                    tid={TIDs.ordered_item_image}
                    width={80}
                />
            </div>

            <span>
                <span className={twJoin(PRODUCT_ROW_LINK_NAME_CLASS_NAME, 'font-product-name text-sm')}>
                    {orderedItem.name}
                </span>
            </span>
        </>
    );

    return (
        <div className="rounded-card bg-background-more vl:p-6 flex flex-col gap-5 p-4">
            <div className="vl:flex-row vl:items-start flex flex-col gap-4">
                <div className="vl:min-h-20 vl:pl-24 relative flex min-w-0 flex-col gap-1">
                    {orderedItem.product?.isVisible ? (
                        <ExtendedNextLink
                            className={twJoin(PRODUCT_ROW_LINK_CLASS_NAME, 'flex w-fit max-w-full flex-col gap-4')}
                            data-focus-color="preserve"
                            href={orderedItem.product.slug}
                            type="product"
                            aria-label={t('Go to product {{ productName }}', {
                                ns: 'accessibility',
                                productName: orderedItem.name,
                            })}
                        >
                            {productIdentityContent}
                        </ExtendedNextLink>
                    ) : (
                        <div className="flex flex-col gap-4">{productIdentityContent}</div>
                    )}

                    <div className="flex flex-wrap gap-x-8 gap-y-2">
                        <OrderedItemColumnInfo
                            tid={TIDs.ordered_item_number}
                            title={t('Order number')}
                            value={
                                <ExtendedNextLink
                                    type="orderDetail"
                                    className="font-semibold"
                                    href={{
                                        pathname: customerOrderDetailUrl,
                                        query: { orderNumber: orderedItem.order.number },
                                    }}
                                >
                                    {orderedItem.order.number}
                                </ExtendedNextLink>
                            }
                        />
                        <OrderedItemColumnInfo
                            tid={TIDs.ordered_item_date}
                            title={t('Creation date')}
                            value={formatDateAndTime(orderedItem.order.creationDate)}
                        />
                        <OrderedItemColumnInfo
                            title={t('Quantity')}
                            value={`${orderedItem.quantity} ${orderedItem.unit}`}
                            wrapperClassName="w-20"
                        />
                        {isPriceVisible(orderedItem.totalPrice.priceWithVat) && (
                            <OrderedItemColumnInfo
                                title={t('Price')}
                                value={formatPrice(orderedItem.totalPrice.priceWithVat)}
                                valueClassName="font-price text-price-default tabular-nums"
                                wrapperClassName="min-w-20"
                            />
                        )}
                    </div>
                </div>
                {orderedItem.remainingComplaintQuantity > 0 && (
                    <div className="flex items-center gap-2 md:ml-auto">
                        <Button
                            aria-haspopup="dialog"
                            className="w-full md:w-auto"
                            size="medium"
                            variant="secondary"
                            onClick={(e) => openCreateComplaintPopup(e, orderedItem.order.uuid, orderedItem)}
                        >
                            {t('Create complaint')}
                        </Button>
                    </div>
                )}
            </div>
        </div>
    );
};

type OrderedItemColumnInfoProps = {
    title: string;
    value: ReactNode;
    valueClassName?: string;
    wrapperClassName?: string;
    tid?: string;
};

const OrderedItemColumnInfo: FC<OrderedItemColumnInfoProps> = ({
    title,
    value,
    valueClassName,
    wrapperClassName,
    tid,
}) => {
    return (
        <div className={twMergeCustom('flex flex-col gap-1', wrapperClassName)}>
            <span className="text-text-less text-sm">{title}</span>
            <span className={valueClassName} data-tid={tid}>
                {value}
            </span>
        </div>
    );
};
