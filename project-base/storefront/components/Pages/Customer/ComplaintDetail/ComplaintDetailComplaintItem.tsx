import { ExtendedNextLink } from 'components/Basic/ExtendedNextLink/ExtendedNextLink';
import { Image } from 'components/Basic/Image/Image';
import { PRODUCT_ROW_LINK_CLASS_NAME, PRODUCT_ROW_LINK_NAME_CLASS_NAME } from 'components/Basic/Link/linkUtils';
import { SelectableCode } from 'components/Basic/SelectableCode/SelectableCode';
import { Tooltip } from 'components/Basic/Tooltip/Tooltip';
import { AdditionalServiceSummaryList } from 'components/Blocks/Product/AdditionalServices/AdditionalServiceSummaryList';
import { CustomerRecordRowInfo } from 'components/Pages/Customer/CustomerRecordElements';
import { TypeComplaintItemFragment } from 'graphql/requests/complaints/fragments/ComplaintItemFragment.generated';
import dynamic from 'next/dynamic';
import { useSessionStore } from 'store/useSessionStore';
import { twJoin } from 'tailwind-merge';
import { useFormatPrice } from 'utils/formatting/useFormatPrice';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { mapOrderItemAdditionalServiceSummaryLines } from 'utils/mappers/additionalServices';
import { isPriceVisible } from 'utils/mappers/price';
import { generateProductImageAlt } from 'utils/productAltText';

type ComplaintDetailComplaintItemProps = {
    complaintItem: TypeComplaintItemFragment;
};

const GALLERY_SHOWN_ITEMS_COUNT = 5;
const ModalGallery = dynamic(
    () => import('components/Basic/ModalGallery/ModalGallery').then((component) => component.ModalGallery),
    { ssr: false },
);

export const ComplaintDetailComplaintItem: FC<ComplaintDetailComplaintItemProps> = ({ complaintItem }) => {
    const { t } = useTranslation();
    const formatPrice = useFormatPrice();
    const updatePortalContent = useSessionStore((s) => s.updatePortalContent);
    const closePortalContent = useSessionStore((s) => s.closePortalContent);
    const storeCurrentFocus = useSessionStore((s) => s.storeCurrentFocus);

    const galleryLastShownItemIndex = GALLERY_SHOWN_ITEMS_COUNT - 1;
    const galleryAdditionalItemsCount = (complaintItem.files?.length ?? 0) - GALLERY_SHOWN_ITEMS_COUNT;
    const additionalServiceLines = mapOrderItemAdditionalServiceSummaryLines(
        complaintItem.orderItem?.relatedItems ?? [],
        formatPrice,
        { includeItemDetails: true },
    );
    const complaintItemUnit = complaintItem.orderItem?.unit;
    const complaintItemTotalPrice = complaintItem.orderItem?.totalPrice;
    // the image is a part of the name link, so it is placed absolutely next to the name
    const productIdentityContent = (
        <>
            <div className="absolute top-0 left-0 flex size-20">
                <Image
                    alt={generateProductImageAlt(
                        complaintItem.product?.fullName ?? complaintItem.productName,
                        complaintItem.product?.mainCategory?.name,
                        complaintItem.product?.mainImage?.name,
                    )}
                    className="size-full object-contain mix-blend-multiply"
                    height={80}
                    src={complaintItem.product?.mainImage?.url}
                    width={80}
                />
            </div>

            <span className={twJoin(PRODUCT_ROW_LINK_NAME_CLASS_NAME, 'font-product-name text-sm wrap-break-word')}>
                {complaintItem.productName}
            </span>
        </>
    );

    const openGallery = (initialIndex: number) => {
        if (complaintItem.files && complaintItem.files.length > 0) {
            storeCurrentFocus();

            updatePortalContent(
                <ModalGallery
                    galleryName={complaintItem.productName}
                    initialIndex={initialIndex}
                    items={complaintItem.files}
                    onCloseModal={closePortalContent}
                />,
            );
        }
    };

    return (
        <div className="border-b-border-default flex flex-col gap-4 border-b pb-5 last:border-none last:pb-0">
            <div className="vl:grid vl:grid-cols-[minmax(0,3fr)_minmax(8rem,2fr)_1fr_2fr] vl:gap-5 flex w-full flex-wrap items-center justify-between gap-3">
                <div className="vl:w-auto relative flex min-h-20 w-full min-w-0 flex-col justify-center pl-25">
                    {complaintItem.product?.isVisible ? (
                        <ExtendedNextLink
                            className={twJoin(PRODUCT_ROW_LINK_CLASS_NAME, 'w-fit max-w-full')}
                            data-focus-color="preserve"
                            href={complaintItem.product.slug}
                            skeletonType="product"
                            type="product"
                            aria-label={t('Go to product {{ productName }}', {
                                ns: 'accessibility',
                                productName: complaintItem.productName,
                            })}
                        >
                            {productIdentityContent}
                        </ExtendedNextLink>
                    ) : (
                        <div>{productIdentityContent}</div>
                    )}
                </div>

                {complaintItem.catnum && (
                    <SelectableCode
                        className="vl:w-auto text-text-less w-full text-sm"
                        label={t('Code')}
                        value={complaintItem.catnum}
                    />
                )}

                <span className="vl:text-left text-right">
                    {complaintItem.quantity}
                    {complaintItemUnit && ` ${complaintItemUnit}`}
                </span>

                {complaintItemTotalPrice && isPriceVisible(complaintItemTotalPrice.priceWithVat) && (
                    <span className="font-price text-right tabular-nums">
                        {formatPrice(complaintItemTotalPrice.priceWithVat)}
                    </span>
                )}
            </div>

            <AdditionalServiceSummaryList className="vl:pl-25" services={additionalServiceLines} />

            <CustomerRecordRowInfo className="items-start" title={t('Description')}>
                <span>{complaintItem.description}</span>
            </CustomerRecordRowInfo>

            {!!complaintItem.files?.length && (
                <CustomerRecordRowInfo className="items-start" title={t('Attachments')}>
                    <ul className="flex w-full flex-wrap items-center gap-2">
                        {complaintItem.files?.map((file, index) => {
                            const isWithAdditionalImages =
                                index === galleryLastShownItemIndex && galleryAdditionalItemsCount > 0;
                            if (index > galleryLastShownItemIndex) {
                                return null;
                            }

                            const imagePosition = index > 4 ? index + 1 : index;

                            return (
                                <li key={file.url}>
                                    <Tooltip label={t('Open gallery')}>
                                        <button
                                            aria-label={t('View complaint images in gallery', { ns: 'accessibility' })}
                                            className={twJoin(
                                                'rounded-control bg-background-default hover:border-border-less flex size-16 cursor-pointer items-center justify-center border border-transparent p-2 transition-colors',
                                                isWithAdditionalImages && 'relative',
                                            )}
                                            type="button"
                                            onClick={() => openGallery(imagePosition)}
                                        >
                                            <Image
                                                alt={file.anchorText || `${complaintItem.productName}-${index}`}
                                                className="size-12 object-contain mix-blend-multiply"
                                                hash={file.url.split('?')[1]}
                                                height={48}
                                                src={file.url.split('?')[0]}
                                                width={48}
                                            />

                                            {isWithAdditionalImages && (
                                                <span className="rounded-control bg-white-alpha-100 absolute top-0 left-0 flex size-full items-center justify-center text-lg font-semibold">
                                                    +{galleryAdditionalItemsCount}
                                                </span>
                                            )}
                                        </button>
                                    </Tooltip>
                                </li>
                            );
                        })}
                    </ul>
                </CustomerRecordRowInfo>
            )}
        </div>
    );
};
