import useTranslation from 'utils/i18n/useTranslationWrapper';
import { formatOpeningHoursRanges } from 'utils/openingHours/formatOpeningHoursRanges';
import { OpeningHoursRange as OpeningHoursRangeType } from 'utils/openingHours/openingHoursOfDay';
import { twMergeCustom } from 'utils/twMerge';
import { OpeningHoursRange } from './OpeningHoursRange';

const NOON = '12:00';

type OpeningHoursDayProps = {
    dayName: string;
    dayDate: string;
    openingHoursRanges: OpeningHoursRangeType[];
    isToday: boolean;
    isPickupDay: boolean;
    isHighlighted: boolean;
    isOnGreyBackground: boolean;
};

/** The first column is for the name of the day, so further ranges wrap to the next line of the last two columns */
const getRangeColumnClassName = (ranges: OpeningHoursRangeType[], index: number): string => {
    const [{ openingTime, closingTime }] = ranges;
    const isClosedInMorning = openingTime >= NOON;
    const isClosedInAfternoon = closingTime > openingTime && closingTime <= NOON;
    const isOpenOverNoon = !isClosedInMorning && !isClosedInAfternoon;

    if (ranges.length === 1 && isOpenOverNoon) {
        return 'col-span-2 col-start-2';
    }

    const isInFirstColumn = ranges.length === 1 ? isClosedInAfternoon : index % 2 === 0;

    return isInFirstColumn ? 'col-start-2' : 'col-start-3';
};

export const OpeningHoursDay: FC<OpeningHoursDayProps> = ({
    dayName,
    dayDate,
    openingHoursRanges,
    isToday,
    isPickupDay,
    isHighlighted,
    isOnGreyBackground,
}) => {
    const { t, lang } = useTranslation();
    const isClosedWholeDay = openingHoursRanges.length === 0;
    const pickupDayLabel = isPickupDay ? `${t('Pickup day opening hours', { ns: 'accessibility' })}, ` : '';
    const accessibleOpeningHours = isClosedWholeDay
        ? t('Closed')
        : `${t('Open')} ${formatOpeningHoursRanges(openingHoursRanges, lang, t('to'))}`;

    return (
        <li
            aria-current={isToday ? 'date' : undefined}
            aria-label={`${pickupDayLabel}${dayName} ${dayDate}, ${accessibleOpeningHours}`}
            className={twMergeCustom(
                'col-span-3 grid list-none grid-cols-subgrid rounded-lg px-3 py-1',
                isHighlighted && 'font-semibold',
                isHighlighted && (isOnGreyBackground ? 'bg-background-default' : 'bg-background-more'),
            )}
        >
            <span aria-hidden="true">
                {dayName} <span className="text-text-less font-normal whitespace-nowrap">{dayDate}</span>
            </span>

            {isClosedWholeDay && (
                <span aria-hidden="true" className="col-span-2 col-start-2 text-right">
                    {t('Closed')}
                </span>
            )}

            {openingHoursRanges.map((range, index) => (
                <OpeningHoursRange
                    key={`${range.openingTime}-${range.closingTime}`}
                    className={twMergeCustom(
                        // a range too long for its column breaks only behind the dash
                        'text-right whitespace-normal',
                        getRangeColumnClassName(openingHoursRanges, index),
                    )}
                    range={range}
                />
            ))}
        </li>
    );
};
