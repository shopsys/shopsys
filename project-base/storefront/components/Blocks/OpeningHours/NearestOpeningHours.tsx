import { useOpeningDayName } from 'components/Blocks/OpeningHours/useOpeningDayName';
import { TIDs } from 'cypress/tids';
import { formatAccessibleTime } from 'utils/accessibility/formatAccessibleTime';
import { useFormatDate } from 'utils/formatting/useFormatDate';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { findNearestOpeningDay } from 'utils/openingHours/openingHoursOfDay';
import { StoreOrPacketeryPoint } from 'utils/packetery/types';
import { twMergeCustom } from 'utils/twMerge';

type NearestOpeningHoursProps = {
    openingHours: StoreOrPacketeryPoint['openingHours'];
    className?: string;
};

export const NearestOpeningHours: FC<NearestOpeningHoursProps> = ({ openingHours, className }) => {
    const { lang } = useTranslation();
    const { formatTimeOfDay } = useFormatDate();
    const getOpeningDayName = useOpeningDayName();

    const nearestOpeningDay = findNearestOpeningDay(openingHours.openingHoursOfDays, formatTimeOfDay());

    if (nearestOpeningDay === null) {
        return null;
    }

    const dayName = getOpeningDayName(nearestOpeningDay.dayOfWeek, openingHours.dayOfWeek);
    const formattedRanges = nearestOpeningDay.openingHoursRanges
        .map(
            ({ openingTime, closingTime }) =>
                `${formatAccessibleTime(openingTime, lang)} - ${formatAccessibleTime(closingTime, lang)}`,
        )
        .join(', ');

    return (
        // the clock of the visitor may differ from the one of the server
        <span
            suppressHydrationWarning
            className={twMergeCustom('text-xs', className)}
            data-tid={TIDs.store_opening_hours}
        >
            {`${dayName} ${formattedRanges}`}
        </span>
    );
};
