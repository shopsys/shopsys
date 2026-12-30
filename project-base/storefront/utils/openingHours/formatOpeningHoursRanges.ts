import { formatAccessibleTime } from 'utils/accessibility/formatAccessibleTime';
import { OpeningHoursRange } from 'utils/openingHours/openingHoursOfDay';

/** Formats the ranges for screen readers, which need a word between the times, e.g. "8 AM to 11 AM, 1 PM to 4 PM" */
export const formatOpeningHoursRanges = (ranges: OpeningHoursRange[], locale: string, separator: string): string =>
    ranges
        .map(
            ({ openingTime, closingTime }) =>
                `${formatAccessibleTime(openingTime, locale)} ${separator} ${formatAccessibleTime(closingTime, locale)}`,
        )
        .join(', ');
