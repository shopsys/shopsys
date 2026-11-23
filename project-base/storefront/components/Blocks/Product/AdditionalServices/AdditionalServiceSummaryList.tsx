import { WrenchIcon } from 'components/Basic/Icon/WrenchIcon';
import { Image } from 'components/Basic/Image/Image';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { twMergeCustom } from 'utils/twMerge';

export type AdditionalServiceSummaryLine = {
    uuid: string;
    name: string;
    code?: string | null;
    deliveryDaysExtension?: number | null;
    imageUrl?: string | null;
    quantity: number;
    unitName?: string | null;
    unitPriceLabel?: string;
    priceLabel: string | null;
};

type AdditionalServiceSummaryListProps = {
    services: AdditionalServiceSummaryLine[];
    className?: string;
    showHeading?: boolean;
    showDeliveryDaysExtension?: boolean;
    isPriceHighlighted?: boolean;
};

export const AdditionalServiceSummaryList: FC<AdditionalServiceSummaryListProps> = ({
    services,
    className,
    showHeading,
    showDeliveryDaysExtension = false,
    isPriceHighlighted = true,
}) => {
    const { t } = useTranslation();

    if (services.length === 0) {
        return null;
    }

    return (
        <div className={twMergeCustom('flex flex-col gap-2', className)}>
            {showHeading && (
                <span className="text-text-less flex items-center gap-2 text-sm font-semibold">
                    <WrenchIcon aria-hidden="true" className="text-text-less size-4 shrink-0" />
                    {t('Additional services')}
                </span>
            )}

            <ul className="flex flex-col gap-2">
                {services.map((service) => {
                    const quantityAndUnitPriceLabel = service.unitPriceLabel
                        ? `${service.quantity} × ${service.unitPriceLabel}${service.unitName ? ` / ${service.unitName}` : ''}`
                        : `${service.quantity}${service.unitName ? ` ${service.unitName}` : ''}`;

                    return (
                        <li
                            key={service.uuid}
                            className="text-text-less grid grid-cols-[minmax(0,1fr)_auto] items-center gap-2 text-sm"
                        >
                            <span className="flex min-w-0 items-center gap-2">
                                {service.imageUrl && (
                                    <Image
                                        alt=""
                                        className="size-6 shrink-0 object-contain mix-blend-multiply"
                                        height={24}
                                        src={service.imageUrl}
                                        width={24}
                                    />
                                )}

                                <span className="flex min-w-0 flex-col">
                                    <span className="wrap-break-words text-text-default font-semibold">
                                        {service.name}
                                    </span>

                                    {showDeliveryDaysExtension &&
                                        service.deliveryDaysExtension !== null &&
                                        service.deliveryDaysExtension !== undefined &&
                                        service.deliveryDaysExtension > 0 && (
                                            <span className="text-text-less text-xs font-normal">
                                                {t('Extends delivery by {{ count }} working days', {
                                                    count: service.deliveryDaysExtension,
                                                })}
                                            </span>
                                        )}

                                    <span className="text-text-default text-xs font-normal tabular-nums">
                                        {quantityAndUnitPriceLabel}
                                    </span>

                                    {service.code && (
                                        <span className="text-xs font-normal">{`${t('Code')}: ${service.code}`}</span>
                                    )}
                                </span>
                            </span>

                            {service.priceLabel !== null && (
                                <span className="flex flex-col items-end whitespace-nowrap tabular-nums">
                                    <span
                                        className={twMergeCustom(
                                            'font-semibold',
                                            isPriceHighlighted ? 'text-price-default' : 'text-text-default',
                                        )}
                                    >
                                        {service.priceLabel}
                                    </span>
                                </span>
                            )}
                        </li>
                    );
                })}
            </ul>
        </div>
    );
};
