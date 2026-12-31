import { formatTimeWithPreposition } from 'utils/accessibility/formatTimeWithPreposition';
import { useFormatDate } from 'utils/formatting/useFormatDate';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { Opening } from 'utils/openingHours/findOpeningChange';

/** Says when a store opens as a part of a sentence, e.g. "at 1 PM", "tomorrow at 9 AM" or "on Monday 1/4 at 6 AM" */
export const useOpeningTimeText = () => {
    const { t, lang } = useTranslation();
    const { formatDayAndMonth } = useFormatDate();

    return ({ openingTime, openingDay, daysFromToday }: Opening): string => {
        const atTime = formatTimeWithPreposition(openingTime, lang);

        if (daysFromToday === 0) {
            return atTime;
        }

        if (daysFromToday === 1) {
            return t('tomorrow {{ atTime }}', { atTime });
        }

        const date = formatDayAndMonth(openingDay.date);
        const textsByDayOfWeek = [
            t('on Monday {{ date }} {{ atTime }}', { date, atTime }),
            t('on Tuesday {{ date }} {{ atTime }}', { date, atTime }),
            t('on Wednesday {{ date }} {{ atTime }}', { date, atTime }),
            t('on Thursday {{ date }} {{ atTime }}', { date, atTime }),
            t('on Friday {{ date }} {{ atTime }}', { date, atTime }),
            t('on Saturday {{ date }} {{ atTime }}', { date, atTime }),
            t('on Sunday {{ date }} {{ atTime }}', { date, atTime }),
        ];

        return textsByDayOfWeek[openingDay.dayOfWeek - 1];
    };
};
