import { useDomainConfig } from 'components/providers/DomainConfigProvider';
import { formatDate, formatDateAndTime, formatDayAndMonth, formatTimeOfDay } from 'utils/formaters/formatDate';
import { useDisplayTimezone } from 'utils/formatting/useDisplayTimezone';

export const useFormatDate = (): {
    formatDate: (date?: Date | string) => string;
    formatDateAndTime: (date?: Date | string) => string;
    formatDayAndMonth: (date?: Date | string) => string;
    formatTimeOfDay: (date?: Date | string) => string;
} => {
    const { defaultLocale } = useDomainConfig();
    const timezone = useDisplayTimezone();

    return {
        formatDate: (date) => formatDate(date, timezone, defaultLocale),
        formatDateAndTime: (date) => formatDateAndTime(date, timezone, defaultLocale),
        formatDayAndMonth: (date) => formatDayAndMonth(date, timezone, defaultLocale),
        formatTimeOfDay: (date) => formatTimeOfDay(date, timezone),
    };
};
