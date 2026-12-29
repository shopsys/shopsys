import { OpeningStatus } from 'components/Blocks/OpeningHours/OpeningStatus';
import { useOpeningDayName } from 'components/Blocks/OpeningHours/useOpeningDayName';
import { TIDs } from 'cypress/tids';
import { TypeOpeningHoursFragment } from 'graphql/requests/stores/fragments/OpeningHoursFragment.generated';
import { Fragment } from 'react';
import { formatAccessibleTime } from 'utils/accessibility/formatAccessibleTime';
import { useFormatDate } from 'utils/formatting/useFormatDate';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { getIsoDayOfWeek } from 'utils/openingHours/openingHoursOfDay';
import { StoreOrPacketeryPoint } from 'utils/packetery/types';
import { twMergeCustom } from 'utils/twMerge';

export const OpeningHours: FC<{
    openingHours: StoreOrPacketeryPoint['openingHours'] | TypeOpeningHoursFragment;
    className?: string;
    /** The table is dense and leaves out the status, for places where it is already shown */
    variant?: 'default' | 'compact' | 'table';
    /**
     * When set (even to null), the days are shown as a standard Monday-Sunday week without dates
     * and the day of the pickup is highlighted instead of today
     */
    pickupDate?: Date | null;
}> = ({ openingHours, className, variant = 'default', pickupDate }) => {
    const { t, lang } = useTranslation();
    const { formatDate, formatDayAndMonth } = useFormatDate();
    const getOpeningDayName = useOpeningDayName();
    const isCompact = variant === 'compact';
    const isTable = variant === 'table';
    const isDefault = variant === 'default';
    const formatDayDate = isTable ? formatDayAndMonth : formatDate;
    const isStandardWeek = pickupDate !== undefined;
    const highlightedDayOfWeek = isStandardWeek
        ? pickupDate !== null
            ? getIsoDayOfWeek(pickupDate)
            : null
        : openingHours.dayOfWeek;
    const openingHoursOfDays = isStandardWeek
        ? [...openingHours.openingHoursOfDays].sort((firstDay, secondDay) => firstDay.dayOfWeek - secondDay.dayOfWeek)
        : openingHours.openingHoursOfDays;

    const formatExceptionDayText = (exceptionDay: {
        from: string;
        to?: string | null;
        times: { open: string; close: string }[];
    }): string => {
        const dateRange = exceptionDay.to
            ? `${formatDate(exceptionDay.from)} - ${formatDate(exceptionDay.to)}`
            : formatDate(exceptionDay.from);

        const timeRanges = exceptionDay.times.length
            ? exceptionDay.times.map(({ open, close }) => `${open} - ${close}`).join(', ')
            : t('Closed');

        return `${dateRange} ${timeRanges}`;
    };

    if (openingHours.openingHoursOfDays.length === 0) {
        return null;
    }

    return (
        <>
            {'exceptionDays' in openingHours &&
                openingHours.exceptionDays?.map((exceptionDay) => (
                    <div
                        key={exceptionDay.from}
                        className={twMergeCustom('text-text-error px-3 pt-0 pb-3 text-xs', className)}
                    >
                        {formatExceptionDayText(exceptionDay)}
                    </div>
                ))}

            <ul
                aria-label={t('Opening hours', { ns: 'accessibility' })}
                className={twMergeCustom(
                    'text-text-default text-xs',
                    isTable
                        ? 'grid grid-cols-[max-content_1fr] gap-x-5 gap-y-1.5'
                        : 'flex flex-col gap-1 self-baseline',
                    className,
                )}
                data-tid={TIDs.opening_hours}
            >
                {openingHoursOfDays.map(({ date, dayOfWeek, openingHoursRanges }) => {
                    const isHighlighted = highlightedDayOfWeek === dayOfWeek;
                    const isToday = !isStandardWeek && isHighlighted;
                    const isClosedWholeDay = openingHoursRanges.length === 0;
                    const dayName = getOpeningDayName(dayOfWeek, isStandardWeek ? null : openingHours.dayOfWeek);
                    const dayLabel = isStandardWeek ? dayName : `${dayName} ${formatDayDate(date)}`;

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
                                'list-none',
                                isTable
                                    ? 'col-span-2 grid grid-cols-subgrid'
                                    : 'flex flex-col flex-wrap gap-x-5 gap-y-2 rounded-lg sm:flex-row sm:items-center',
                                isTable && isHighlighted && 'font-semibold',
                                isCompact && 'px-3 py-2',
                                isCompact && isHighlighted && 'bg-background-default',
                                isDefault && 'p-2',
                                isDefault && isHighlighted && 'bg-background-accent-less',
                                !isTable && !isHighlighted && 'hover:bg-background-more',
                            )}
                        >
                            <span
                                aria-hidden="true"
                                className={twMergeCustom(
                                    !isTable && 'font-secondary font-semibold',
                                    isCompact && 'w-36 text-xs',
                                    isDefault && 'h6 w-44',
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

                            {isToday && !isTable && (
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
