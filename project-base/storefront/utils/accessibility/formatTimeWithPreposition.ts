import { formatAccessibleTime } from 'utils/accessibility/formatAccessibleTime';

const CZECH_HOURS_WITH_LONG_PREPOSITION = [2, 3, 4, 12, 13, 14, 20, 21, 22, 23];

const getTimePreposition = (hours: number, locale: string): string => {
    switch (locale) {
        case 'cs':
            return CZECH_HOURS_WITH_LONG_PREPOSITION.includes(hours) ? 've' : 'v';
        case 'sk':
            return 'o';
        default:
            return 'at';
    }
};

/**
 * Formats the time something happens at, the Czech preposition depends on the hour, e.g. "v 9:00", but "ve 13:00".
 * The preposition is not in the translations, so another locale of the project needs its own case above.
 */
export const formatTimeWithPreposition = (timeString: string, locale: string): string =>
    `${getTimePreposition(parseInt(timeString, 10), locale)} ${formatAccessibleTime(timeString, locale)}`;
