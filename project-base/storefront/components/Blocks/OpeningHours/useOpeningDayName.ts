import useTranslation from 'utils/i18n/useTranslationWrapper';

const DAYS_IN_WEEK = 7;

/** Names a day of the following week, i.e. today and tomorrow instead of their day of the week */
export const useOpeningDayName = () => {
    const { t } = useTranslation();

    const dayNames = [
        t('Monday'),
        t('Tuesday'),
        t('Wednesday'),
        t('Thursday'),
        t('Friday'),
        t('Saturday'),
        t('Sunday'),
    ];

    return (dayOfWeek: number, currentDayOfWeek: number | null): string => {
        const dayName = dayNames[dayOfWeek - 1];

        if (currentDayOfWeek === null) {
            return dayName;
        }

        const daysFromToday = (dayOfWeek - currentDayOfWeek + DAYS_IN_WEEK) % DAYS_IN_WEEK;

        switch (daysFromToday) {
            case 0:
                return t('Today');
            case 1:
                return t('Tomorrow');
            default:
                return dayName;
        }
    };
};
