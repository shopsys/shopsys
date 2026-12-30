import { TIDs } from 'cypress/tids';
import { useDisplayTimezone } from 'utils/formatting/useDisplayTimezone';
import { useFormatDate } from 'utils/formatting/useFormatDate';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { findOpeningHoursOfDate } from 'utils/openingHours/openingHoursOfDay';
import { applyExceptionDay } from 'utils/packetery/applyExceptionDay';
import { StoreOrPacketeryPoint } from 'utils/packetery/types';
import { twMergeCustom } from 'utils/twMerge';
import { OpeningHoursDay } from './OpeningHoursDay';
import { OpeningHoursRanges } from './OpeningHoursRanges';
import { useOpeningDayName } from './useOpeningDayName';

type OpeningHoursProps = {
    openingHours: StoreOrPacketeryPoint['openingHours'];
    /** When set (even to null, i.e. unknown), the day of the pickup is highlighted instead of today */
    pickupDate?: Date | null;
    isOnGreyBackground?: boolean;
};

/** Opening hours of the following seven days */
export const OpeningHours: FC<OpeningHoursProps> = ({
    openingHours,
    pickupDate,
    isOnGreyBackground = false,
    className,
}) => {
    const { t } = useTranslation();
    const { formatDate, formatDayAndMonth } = useFormatDate();
    const timezone = useDisplayTimezone();
    const getOpeningDayName = useOpeningDayName();
    const { openingHoursOfDays, dayOfWeek: currentDayOfWeek, exceptionDays } = openingHours;
    const pickupDay = pickupDate ? findOpeningHoursOfDate(openingHoursOfDays, pickupDate, timezone) : null;

    if (openingHoursOfDays.length === 0) {
        return null;
    }

    return (
        <div className={twMergeCustom('text-text-default flex w-full flex-col gap-2.5 text-sm font-normal', className)}>
            {exceptionDays?.map(({ from, to, times }) => (
                <p key={from} className="text-text-error text-xs">
                    {to ? `${formatDate(from)} - ${formatDate(to)}` : formatDate(from)}{' '}
                    {times.length > 0 ? (
                        <OpeningHoursRanges
                            ranges={times.map(({ open, close }) => ({ openingTime: open, closingTime: close }))}
                        />
                    ) : (
                        t('Closed')
                    )}
                </p>
            ))}

            <ul
                aria-label={t('Opening hours', { ns: 'accessibility' })}
                className={twMergeCustom(
                    '-mx-3 grid grid-cols-[minmax(min-content,1fr)_repeat(2,minmax(6.25rem,max-content))] gap-x-4',
                    isOnGreyBackground &&
                        'max-vl:grid-cols-[minmax(min-content,1fr)_repeat(2,minmax(6rem,max-content))] max-vl:gap-x-3',
                )}
                data-tid={TIDs.opening_hours}
            >
                {openingHoursOfDays.map((openingHoursOfDay) => {
                    const { date, dayOfWeek } = openingHoursOfDay;
                    const { openingHoursRanges } = applyExceptionDay(
                        openingHoursOfDay,
                        exceptionDays,
                        new Date(date),
                        timezone,
                    );
                    const isToday = dayOfWeek % 7 === currentDayOfWeek % 7;
                    const isPickupDay = openingHoursOfDay === pickupDay;

                    return (
                        <OpeningHoursDay
                            key={dayOfWeek}
                            dayDate={formatDayAndMonth(date)}
                            dayName={getOpeningDayName(dayOfWeek, currentDayOfWeek)}
                            isHighlighted={pickupDate === undefined ? isToday : isPickupDay}
                            isOnGreyBackground={isOnGreyBackground}
                            isPickupDay={isPickupDay}
                            isToday={isToday}
                            openingHoursRanges={openingHoursRanges}
                        />
                    );
                })}
            </ul>
        </div>
    );
};
