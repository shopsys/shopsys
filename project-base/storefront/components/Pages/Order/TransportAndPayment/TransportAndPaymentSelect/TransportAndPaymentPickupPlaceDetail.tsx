import { AnimateCollapseDiv } from 'components/Basic/Animations/AnimateCollapseDiv';
import { ArrowIcon } from 'components/Basic/Icon/ArrowIcon';
import { ExpectedDeliveryDateInfo } from 'components/Blocks/ExpectedDeliveryDateInfo/ExpectedDeliveryDateInfo';
import { SelectedPickupPlaceOpeningHours } from 'components/Blocks/OpeningHours/SelectedPickupPlaceOpeningHours';
import { AnimatePresence } from 'framer-motion';
import { ButtonHTMLAttributes, MouseEvent, ReactNode, useId, useState } from 'react';
import { twJoin } from 'tailwind-merge';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { StoreOrPacketeryPoint } from 'utils/packetery/types';

export type TransportAndPaymentPickupPlaceOpeningHoursDisplay = 'accordion' | 'expanded';
export type TransportAndPaymentPickupPlaceDetailLayout = 'default' | 'compact';

type TransportAndPaymentPickupPlaceDetailProps = {
    pickupPlace: StoreOrPacketeryPoint;
    expectedDeliveryDate?: string | null;
    isActive?: boolean;
    disabled?: boolean;
    showChangeButton?: boolean;
    openingHoursDisplay?: TransportAndPaymentPickupPlaceOpeningHoursDisplay;
    layout?: TransportAndPaymentPickupPlaceDetailLayout;
    openPickupPlacePopup?: () => void;
};

type TransportAndPaymentPickupPlaceDetailActionButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
    children: ReactNode;
};

const TransportAndPaymentPickupPlaceDetailActionButton: FC<TransportAndPaymentPickupPlaceDetailActionButtonProps> = ({
    children,
    className,
    type = 'button',
    ...props
}) => (
    <button
        className={twJoin(
            'group flex cursor-pointer items-center gap-1 rounded-sm text-left text-sm underline hover:no-underline disabled:pointer-events-none disabled:opacity-50',
            className,
        )}
        type={type}
        {...props}
    >
        {children}
    </button>
);

export const TransportAndPaymentPickupPlaceDetail: FC<TransportAndPaymentPickupPlaceDetailProps> = ({
    pickupPlace,
    expectedDeliveryDate,
    isActive,
    disabled,
    showChangeButton,
    openingHoursDisplay = 'accordion',
    layout = 'default',
    openPickupPlacePopup,
}) => {
    const { t } = useTranslation();
    const openingHoursId = useId();
    const [areOpeningHoursExpanded, setAreOpeningHoursExpanded] = useState(false);

    const stopLabelClick = (event: MouseEvent<HTMLButtonElement>) => {
        event.preventDefault();
        event.stopPropagation();
    };

    const openPickupPlacePopupWithoutChangingTransport = (event: MouseEvent<HTMLButtonElement>) => {
        stopLabelClick(event);
        openPickupPlacePopup?.();
    };

    const toggleOpeningHours = (event: MouseEvent<HTMLButtonElement>) => {
        stopLabelClick(event);
        setAreOpeningHoursExpanded((currentValue) => !currentValue);
    };

    return (
        <div className={twJoin('flex flex-col', layout !== 'compact' && 'mt-2 gap-2 md:gap-1')}>
            <span className={twJoin('text-sm', showChangeButton || isActive ? 'text-text-default' : 'text-text-less')}>
                {pickupPlace.name}, {pickupPlace.city}, {pickupPlace.street}
            </span>

            {expectedDeliveryDate !== undefined && (
                <ExpectedDeliveryDateInfo isPersonalPickup expectedDeliveryDate={expectedDeliveryDate} />
            )}

            <div
                className={twJoin(
                    'flex items-end justify-between gap-2 md:flex-row',
                    areOpeningHoursExpanded && 'flex-col',
                )}
            >
                {openingHoursDisplay === 'accordion' && (
                    <div className={twJoin('flex flex-col md:w-auto', areOpeningHoursExpanded && 'w-full')}>
                        <TransportAndPaymentPickupPlaceDetailActionButton
                            aria-controls={openingHoursId}
                            aria-expanded={areOpeningHoursExpanded}
                            disabled={disabled}
                            onClick={toggleOpeningHours}
                        >
                            {t('Opening hours')}

                            <ArrowIcon
                                aria-hidden="true"
                                className={twJoin(
                                    'text-link-default group-hover:text-link-hovered size-4 min-w-4 transition motion-reduce:transition-none',
                                    areOpeningHoursExpanded && 'rotate-180',
                                )}
                            />
                        </TransportAndPaymentPickupPlaceDetailActionButton>

                        <AnimatePresence initial={false}>
                            {areOpeningHoursExpanded && (
                                <AnimateCollapseDiv
                                    className="mt-3 block!"
                                    id={openingHoursId}
                                    keyName="store-opening-hours"
                                >
                                    <SelectedPickupPlaceOpeningHours
                                        className="w-full"
                                        openingHours={pickupPlace.openingHours}
                                        variant="compact"
                                    />
                                </AnimateCollapseDiv>
                            )}
                        </AnimatePresence>
                    </div>
                )}

                {showChangeButton && (
                    <TransportAndPaymentPickupPlaceDetailActionButton
                        aria-haspopup="dialog"
                        disabled={disabled}
                        onClick={openPickupPlacePopupWithoutChangingTransport}
                    >
                        {t('Change pickup place')}
                    </TransportAndPaymentPickupPlaceDetailActionButton>
                )}
            </div>

            {isActive && openingHoursDisplay === 'expanded' && (
                <SelectedPickupPlaceOpeningHours openingHours={pickupPlace.openingHours} />
            )}
        </div>
    );
};
