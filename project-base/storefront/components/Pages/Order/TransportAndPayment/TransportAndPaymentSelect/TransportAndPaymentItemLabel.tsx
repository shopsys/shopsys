import { Image } from 'components/Basic/Image/Image';
import { ExpectedDeliveryDateInfo } from 'components/Blocks/ExpectedDeliveryDateInfo/ExpectedDeliveryDateInfo';
import { TIDs } from 'cypress/tids';
import { TypeImageFragment } from 'graphql/requests/images/fragments/ImageFragment.generated';
import { twJoin } from 'tailwind-merge';
import { useFormatPrice } from 'utils/formatting/useFormatPrice';
import { getImageAlt } from 'utils/imageAltText';
import { isPriceVisible } from 'utils/mappers/price';
import { StoreOrPacketeryPoint } from 'utils/packetery/types';

type TransportAndPaymentItemLabelProps = {
    name: string;
    price?: { priceWithVat: string; priceWithoutVat: string; vatAmount: string };
    expectedDeliveryDate?: string | null;
    isPersonalPickup?: boolean;
    description?: string | null;
    image?: TypeImageFragment | null;
    /** The chosen pickup place, shown together with the date of the pickup instead of the description */
    pickupPlace?: StoreOrPacketeryPoint;
    isImageOnWhiteBackground?: boolean;
    disabled?: boolean;
    isPriceNextToDeliveryDateOnSmallScreen?: boolean;
    unknownDeliveryDateExplanation?: string;
};

export const TransportAndPaymentItemLabel: FC<TransportAndPaymentItemLabelProps> = ({
    name,
    price,
    expectedDeliveryDate,
    isPersonalPickup = false,
    description,
    image,
    pickupPlace,
    isImageOnWhiteBackground,
    disabled,
    isPriceNextToDeliveryDateOnSmallScreen = false,
    unknownDeliveryDateExplanation,
}) => {
    const formatPrice = useFormatPrice();
    const isPriceOnSecondLineOnSmallScreen = isPriceNextToDeliveryDateOnSmallScreen && !pickupPlace;
    const secondaryText = pickupPlace
        ? `${pickupPlace.street}, ${pickupPlace.postcode} ${pickupPlace.city}`
        : description;
    const isExpectedDeliveryDateVisible = expectedDeliveryDate !== undefined && (!disabled || !!pickupPlace);

    const imageElement = (
        <div
            data-tid={TIDs.transport_and_payment_list_item_image}
            className={twJoin(
                'isolate flex h-12 w-20 min-w-20 shrink-0 items-center justify-center rounded-xl',
                isImageOnWhiteBackground ? 'bg-background-default' : 'bg-background-more',
                !!pickupPlace && 'max-vl:w-12 max-vl:min-w-12',
                !image && 'hidden',
            )}
        >
            <Image
                alt={getImageAlt(image?.name, name)}
                className={twJoin(
                    'aspect-video h-7 object-contain object-center mix-blend-multiply',
                    !!pickupPlace && 'max-vl:h-6 max-vl:w-10',
                )}
                height={28}
                src={image?.url}
                width={60}
            />
        </div>
    );

    const priceElement = price && isPriceVisible(price.priceWithVat) && (
        <div
            data-tid={TIDs.transport_and_payment_price}
            className={twJoin(
                'font-secondary text-text-default ml-auto text-sm font-semibold',
                isPriceOnSecondLineOnSmallScreen && 'max-sm:col-start-3 max-sm:row-start-2 max-sm:whitespace-nowrap',
            )}
        >
            {formatPrice(price.priceWithVat)}
        </div>
    );

    return (
        <div className="flex w-full flex-col">
            <div
                className={twJoin(
                    pickupPlace ? 'vl:items-center items-start' : 'items-center',
                    isPriceOnSecondLineOnSmallScreen
                        ? 'grid grid-cols-[auto_1fr_auto] gap-x-3 gap-y-2 sm:flex sm:flex-row sm:gap-3'
                        : 'flex flex-row gap-3',
                )}
            >
                {imageElement}

                <div
                    className={twJoin(
                        'flex min-w-0 flex-col',
                        pickupPlace ? 'gap-0.5' : 'gap-1',
                        isPriceOnSecondLineOnSmallScreen && 'max-sm:contents',
                    )}
                >
                    <div
                        className={twJoin(
                            'flex min-w-0 flex-col',
                            pickupPlace ? 'gap-0.5' : 'gap-1',
                            isPriceOnSecondLineOnSmallScreen &&
                                'max-sm:col-span-2 max-sm:col-start-2 max-sm:row-start-1',
                            isPriceOnSecondLineOnSmallScreen && !image && 'max-sm:col-span-3 max-sm:col-start-1',
                        )}
                    >
                        <div className="text-text-default" data-tid={TIDs.pages_order_selectitem_label_name}>
                            {pickupPlace ? `${name}: ${pickupPlace.name}` : name}
                        </div>

                        {secondaryText && (
                            <div
                                className={twJoin(
                                    'text-xs',
                                    pickupPlace
                                        ? 'text-text-default font-(family-name:--font-body) font-normal'
                                        : 'text-text-less',
                                )}
                            >
                                {secondaryText}
                            </div>
                        )}
                    </div>

                    {isExpectedDeliveryDateVisible && (
                        <div
                            className={twJoin(
                                isPriceOnSecondLineOnSmallScreen && 'max-sm:col-span-2 max-sm:row-start-2',
                            )}
                        >
                            <ExpectedDeliveryDateInfo
                                className={pickupPlace && 'font-(family-name:--font-body) text-xs'}
                                expectedDeliveryDate={expectedDeliveryDate}
                                isPersonalPickup={isPersonalPickup}
                                unknownDeliveryDateExplanation={unknownDeliveryDateExplanation}
                            />
                        </div>
                    )}
                </div>

                {priceElement}
            </div>
        </div>
    );
};
