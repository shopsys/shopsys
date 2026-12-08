import { OpeningStatus } from 'components/Blocks/OpeningHours/OpeningStatus';
import { TIDs } from 'cypress/tids';
import { TypeOpeningHoursFragment } from 'graphql/requests/stores/fragments/OpeningHoursFragment.generated';
import { Fragment } from 'react';
import { formatAccessibleTime } from 'utils/accessibility/formatAccessibleTime';
import { useFormatDate } from 'utils/formatting/useFormatDate';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { getIsoDayOfWeek } from 'utils/openingHours/openingHoursOfDay';
import { PacketeryExceptionDay, StoreOrPacketeryPoint } from 'utils/packetery/types';
import { twMergeCustom } from 'utils/twMerge';

export const OpeningHours: FC<{
    openingHours: StoreOrPacketeryPoint['openingHours'] | TypeOpeningHoursFragment;
    className?: string;
    variant?: 'default' | 'compact';
    /**
     * When set (even to null), the days are shown as a standard Monday-Sunday week without dates
     * and the day of the pickup is highlighted instead of today
     */
    pickupDate?: Date | null;
}> = ({ openingHours, className, variant = 'default', pickupDate }) => {
    const { t, lang } = useTranslation();
    const { formatDate } = useFormatDate();
    const isStandardWeek = pickupDate !== undefined;
    const highlightedDayOfWeek = isStandardWeek
        ? pickupDate !== null
            ? getIsoDayOfWeek(pickupDate)
            : null
        : openingHours.dayOfWeek;
    const openingHoursOfDays = isStandardWeek
        ? [...openingHours.openingHoursOfDays].sort((firstDay, secondDay) => firstDay.dayOfWeek - secondDay.dayOfWeek)
        : openingHours.openingHoursOfDays;

    const dayNames = [
        t('Monday'),
        t('Tuesday'),
        t('Wednesday'),
        t('Thursday'),
        t('Friday'),
        t('Saturday'),
        t('Sunday'),
    ];

    const getDayName = (currentDayOfWeek: number, requestedDayOfWeek: number): string => {
        const dayName = dayNames[requestedDayOfWeek - 1];

        if (isStandardWeek) {
            return dayName;
        }

        switch (requestedDayOfWeek - currentDayOfWeek) {
            case 0:
                return t('Today');
            case 1:
                return t('Tomorrow');
            default:
                return dayName;
        }
    };

    if (openingHours.openingHoursOfDays.length === 0) {
        return null;
    }

    return (
        <>
            {'exceptionDays' in openingHours && (
                <OpeningHoursExceptions className={className} exceptionDays={openingHours.exceptionDays} />
            )}

            <ul
                aria-label={t('Opening hours', { ns: 'accessibility' })}
                className={twMergeCustom('text-text-default flex flex-col gap-1 self-baseline text-xs', className)}
                data-tid={TIDs.opening_hours}
            >
                {openingHoursOfDays.map(({ date, dayOfWeek, openingHoursRanges }) => {
                    const isHighlighted = highlightedDayOfWeek === dayOfWeek;
                    const isToday = !isStandardWeek && isHighlighted;
                    const isClosedWholeDay = openingHoursRanges.length === 0;
                    const isCompact = variant === 'compact';
                    const dayLabel = isStandardWeek
                        ? getDayName(openingHours.dayOfWeek, dayOfWeek)
                        : `${getDayName(openingHours.dayOfWeek, dayOfWeek)} ${formatDate(date)}`;

                    const ariaClosedText = `${dayLabel}, ${t('Closed')}`;
                    const ariaOpenText = `${dayLabel}, ${t('Open')} ${openingHoursRanges
                        .map(({ openingTime, closingTime }) => {
                            const openingFormatted = formatAccessibleTime(openingTime, lang);
                            const closingFormatted = formatAccessibleTime(closingTime, lang);

                            return `${openingFormatted} ${t('to')} ${closingFormatted}`;
                        })
                        .join(', ')}`;

                    const dayAriaText = isClosedWholeDay ? ariaClosedText : ariaOpenText;

                    return (
                        <li
                            key={dayOfWeek}
                            aria-current={isToday ? 'date' : undefined}
                            aria-label={dayAriaText}
                            className={twMergeCustom(
                                'rounded-card flex list-none flex-col flex-wrap gap-x-5 gap-y-2 sm:flex-row sm:items-center',
                                isCompact ? 'px-3 py-2' : 'p-2',
                                isHighlighted && !isCompact && 'bg-background-accent-less',
                                isHighlighted && isCompact && 'bg-background-default',
                                !isHighlighted && 'hover:bg-background-more',
                            )}
                        >
                            <span
                                aria-hidden="true"
                                className={twMergeCustom(
                                    'font-secondary font-semibold',
                                    isCompact ? 'w-36 text-xs' : 'h6 w-44',
                                )}
                            >
                                {dayLabel}
                            </span>

                            <span aria-hidden="true" className={twMergeCustom(isCompact && 'text-xs')}>
                                {isClosedWholeDay
                                    ? t('Closed')
                                    : openingHoursRanges.map(({ openingTime, closingTime }, index) => {
                                          const openingFormatted = formatAccessibleTime(openingTime, lang);
                                          const closingFormatted = formatAccessibleTime(closingTime, lang);

                                          return (
                                              <Fragment key={`${openingTime}-${closingTime}`}>
                                                  {index > 0 && ','} {openingFormatted} - {closingFormatted}
                                              </Fragment>
                                          );
                                      })}
                            </span>

                            {isToday && (
                                <OpeningStatus
                                    className={twMergeCustom('self-baseline sm:self-auto', isCompact && 'text-xs')}
                                    status={openingHours.status}
                                />
                            )}
                        </li>
                    );
                })}
            </ul>
        </>
    );
};

type OpeningHoursExceptionsProps = {
    exceptionDays: PacketeryExceptionDay[] | undefined;
    className?: string;
};

/**
 * Holidays and other changes of the regular opening hours of a pickup point, one line each.
 */
export const OpeningHoursExceptions: FC<OpeningHoursExceptionsProps> = ({ exceptionDays, className }) => {
    const { t } = useTranslation();
    const { formatDate } = useFormatDate();

    const formatExceptionDayText = (exceptionDay: PacketeryExceptionDay): string => {
        const dateRange = exceptionDay.to
            ? `${formatDate(exceptionDay.from)} - ${formatDate(exceptionDay.to)}`
            : formatDate(exceptionDay.from);

        const timeRanges = exceptionDay.times.length
            ? exceptionDay.times.map(({ open, close }) => `${open} - ${close}`).join(', ')
            : t('Closed');

        return `${dateRange} ${timeRanges}`;
    };

    return exceptionDays?.map((exceptionDay) => (
        <div key={exceptionDay.from} className={twMergeCustom('text-text-error px-3 pt-0 pb-3 text-xs', className)}>
            {formatExceptionDayText(exceptionDay)}
        </div>
    ));
};
