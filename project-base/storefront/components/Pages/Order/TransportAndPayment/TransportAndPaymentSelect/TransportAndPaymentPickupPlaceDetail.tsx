import { AnimateCollapseDiv } from 'components/Basic/Animations/AnimateCollapseDiv';
import { ArrowIcon } from 'components/Basic/Icon/ArrowIcon';
import { OpeningHours } from 'components/Blocks/OpeningHours/OpeningHours';
import { OpeningStatusRow } from 'components/Blocks/OpeningHours/OpeningStatusRow';
import { TIDs } from 'cypress/tids';
import { AnimatePresence } from 'framer-motion';
import { useId, useState } from 'react';
import { twJoin } from 'tailwind-merge';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { getPickupDate } from 'utils/openingHours/getPickupDate';
import { StoreOrPacketeryPoint } from 'utils/packetery/types';
import { twMergeCustom } from 'utils/twMerge';

type TransportAndPaymentPickupPlaceDetailProps = {
    pickupPlace: StoreOrPacketeryPoint;
    expectedDeliveryDate?: string | null;
    disabled?: boolean;
    /** The pickup place can be changed only with this callback */
    openPickupPlacePopup?: () => void;
};

/** Opening hours of the chosen pickup place, always visible on desktop and opened by their first line on mobile */
export const TransportAndPaymentPickupPlaceDetail: FC<TransportAndPaymentPickupPlaceDetailProps> = ({
    pickupPlace,
    expectedDeliveryDate,
    disabled,
    openPickupPlacePopup,
    className,
}) => {
    const { t } = useTranslation();
    const openingHoursId = useId();
    const [areOpeningHoursExpanded, setAreOpeningHoursExpanded] = useState(false);
    const { openingHours } = pickupPlace;
    const pickupDate = getPickupDate(expectedDeliveryDate);
    const hasOpeningHours = openingHours.openingHoursOfDays.length > 0;

    const toggleOpeningHours = () => setAreOpeningHoursExpanded((currentValue) => !currentValue);

    return (
        <div className={twMergeCustom('vl:gap-4 flex w-full flex-col', className)}>
            {hasOpeningHours && (
                <>
                    <div className="max-vl:hidden flex flex-col gap-4" data-tid={TIDs.pickup_place_opening_hours}>
                        <OpeningStatusRow className="text-sm/5" openingHours={openingHours} pickupDate={pickupDate} />
                        <OpeningHours isOnGreyBackground openingHours={openingHours} pickupDate={pickupDate} />
                    </div>

                    <div className="vl:hidden mt-2">
                        <button
                            aria-controls={openingHoursId}
                            aria-expanded={areOpeningHoursExpanded}
                            className="flex min-h-11 w-full cursor-pointer items-center justify-between gap-1 rounded-sm py-1 text-left text-sm/5 disabled:pointer-events-none disabled:opacity-50"
                            disabled={disabled}
                            type="button"
                            onClick={toggleOpeningHours}
                        >
                            <span className="sr-only">{t('Opening hours')}</span>
                            <OpeningStatusRow
                                className="text-sm/5"
                                fallback={<span aria-hidden="true">{t('Opening hours')}</span>}
                                openingHours={openingHours}
                                pickupDate={pickupDate}
                            />
                            <ArrowIcon
                                aria-hidden="true"
                                className={twJoin(
                                    'text-icon-less -mr-1.5 size-6 shrink-0 transition motion-reduce:transition-none',
                                    areOpeningHoursExpanded && 'rotate-180',
                                )}
                            />
                        </button>

                        <div id={openingHoursId}>
                            <AnimatePresence initial={false}>
                                {areOpeningHoursExpanded && (
                                    <AnimateCollapseDiv
                                        className="-mx-3 block! px-3"
                                        keyName="pickup-place-opening-hours"
                                    >
                                        <OpeningHours
                                            isOnGreyBackground
                                            className="pb-2"
                                            openingHours={openingHours}
                                            pickupDate={pickupDate}
                                        />
                                    </AnimateCollapseDiv>
                                )}
                            </AnimatePresence>
                        </div>
                    </div>
                </>
            )}

            {openPickupPlacePopup !== undefined && (
                <button
                    aria-haspopup="dialog"
                    className="font-secondary max-vl:border-border-less max-vl:min-h-12 max-vl:border-t vl:self-end vl:text-xs/4 cursor-pointer text-left text-sm/5 font-semibold underline hover:no-underline disabled:pointer-events-none disabled:opacity-50"
                    disabled={disabled}
                    type="button"
                    onClick={openPickupPlacePopup}
                >
                    {t('Change pickup place')}
                </button>
            )}
        </div>
    );
};
