import { TIDs } from 'cypress/tids';
import { TypeOpeningHoursFragment } from 'graphql/requests/stores/fragments/OpeningHoursFragment.generated';
import { formatAccessibleTime } from 'utils/accessibility/formatAccessibleTime';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { twMergeCustom } from 'utils/twMerge';

type OpeningHoursTodayProps = {
    openingHours: TypeOpeningHoursFragment;
    className?: string;
};

export default function OpeningHoursToday({ openingHours, className }: OpeningHoursTodayProps) {
    const { t, lang } = useTranslation();

    const todayOpeningDayRanges = openingHours.openingHoursOfDays[0].openingHoursRanges;

    if (todayOpeningDayRanges.length === 0) {
        return null;
    }

    const ariaLabel = `${t('Today opening hours', { ns: 'accessibility' })} ${todayOpeningDayRanges
        .map(({ openingTime, closingTime }) => {
            const openingFormatted = formatAccessibleTime(openingTime, lang);
            const closingFormatted = formatAccessibleTime(closingTime, lang);

            return `${openingFormatted} ${t('to')} ${closingFormatted}`;
        })
        .join(', ')}`;

    return (
        <div
            aria-current="date"
            aria-label={ariaLabel}
            className={twMergeCustom('ml-2.5 text-xs', className)}
            data-tid={TIDs.store_opening_hours}
        >
            {todayOpeningDayRanges.map(({ openingTime, closingTime }, index) => {
                const openingFormatted = formatAccessibleTime(openingTime, lang);
                const closingFormatted = formatAccessibleTime(closingTime, lang);

                return (
                    <span key={`${openingTime}-${closingTime}`} aria-hidden="true">
                        {index > 0 && ','} {openingFormatted} - {closingFormatted}
                    </span>
                );
            })}
        </div>
    );
}
