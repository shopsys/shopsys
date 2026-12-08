import { AnimateCollapseDiv } from 'components/Basic/Animations/AnimateCollapseDiv';
import { ArrowIcon } from 'components/Basic/Icon/ArrowIcon';
import { StoreIcon } from 'components/Basic/Icon/StoreIcon';
import { TextButton } from 'components/Basic/TextButton/TextButton';
import { OpeningHours } from 'components/Blocks/OpeningHours/OpeningHours';
import OpeningHoursToday from 'components/Blocks/OpeningHours/OpeningHoursToday';
import { OpeningStatus } from 'components/Blocks/OpeningHours/OpeningStatus';
import { TIDs } from 'cypress/tids';
import { AnimatePresence } from 'framer-motion';
import { useId, useState } from 'react';
import { twJoin } from 'tailwind-merge';
import { useCurrentCart } from 'utils/cart/useCurrentCart';
import useTranslation from 'utils/i18n/useTranslationWrapper';

// the chosen pickup place as a card: the place and its address, today's opening hours and status, and the next days
// on demand, so the opening hours do not outweigh the form around it
export const ContactInformationDeliveryPickUpAddress: FC = () => {
    const { t } = useTranslation();
    const { pickupPlace } = useCurrentCart();
    const [isWeekOpeningHoursVisible, setIsWeekOpeningHoursVisible] = useState(false);
    const weekOpeningHoursId = useId();

    if (!pickupPlace) {
        return null;
    }

    const hasTodayOpeningHours = pickupPlace.openingHours.openingHoursOfDays[0]?.openingHoursRanges.length > 0;
    // today is already shown above the toggle, so the week lists only the next days
    const nextDaysOpeningHours = {
        ...pickupPlace.openingHours,
        openingHoursOfDays: pickupPlace.openingHours.openingHoursOfDays.filter(
            ({ dayOfWeek }) => dayOfWeek !== pickupPlace.openingHours.dayOfWeek,
        ),
    };

    return (
        <div className="flex flex-col gap-4 rounded-card bg-background-more p-4 sm:p-5">
            <div className="flex items-start gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-background-default">
                    <StoreIcon aria-hidden="true" className="size-5" focusable="false" />
                </span>

                <div className="flex min-w-0 flex-1 flex-col">
                    <p className="font-semibold">{pickupPlace.name}</p>

                    <p className="text-sm text-text-less">
                        {pickupPlace.street}, {pickupPlace.postcode} {pickupPlace.city}, {pickupPlace.country.name}
                    </p>
                </div>
            </div>

            {/* today's status and hours change with the date, so the snapshots black out this part through the tid */}
            <div
                className="flex flex-col gap-4 border-t border-t-border-less pt-4"
                data-tid={TIDs.opening_hours_in_contact_information}
            >
                <div className="flex flex-wrap items-center gap-2">
                    {hasTodayOpeningHours && (
                        <div className="flex items-center gap-1 text-sm">
                            <span aria-hidden="true">{t('Today')}</span>
                            <OpeningHoursToday className="ml-0 text-sm" openingHours={pickupPlace.openingHours} />
                        </div>
                    )}

                    {/* the status follows the hours like on the today row of the opening hours list */}
                    <OpeningStatus status={pickupPlace.openingHours.status} />
                </div>

                <div className="flex flex-col gap-3">
                    <TextButton
                        aria-controls={weekOpeningHoursId}
                        aria-expanded={isWeekOpeningHoursVisible}
                        className="w-fit"
                        onClick={() => setIsWeekOpeningHoursVisible((isVisible) => !isVisible)}
                    >
                        {t('Opening hours this week')}
                        <ArrowIcon
                            aria-hidden="true"
                            className={twJoin('size-4 transition-transform', isWeekOpeningHoursVisible && 'rotate-180')}
                        />
                    </TextButton>

                    <AnimatePresence initial={false}>
                        {isWeekOpeningHoursVisible && (
                            <AnimateCollapseDiv className="block!" id={weekOpeningHoursId} keyName="week-opening-hours">
                                {/* the days keep side padding for the highlighted today, which is not in this list,
                                    so they move by it to line up with today's hours above */}
                                <OpeningHours className="-mx-3" openingHours={nextDaysOpeningHours} />
                            </AnimateCollapseDiv>
                        )}
                    </AnimatePresence>
                </div>
            </div>
        </div>
    );
};
