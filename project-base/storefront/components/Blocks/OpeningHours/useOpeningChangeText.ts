import { TypeOpeningHoursFragment } from 'graphql/requests/stores/fragments/OpeningHoursFragment.generated';
import { TypeStoreOpeningStatusEnum } from 'graphql/types';
import { formatAccessibleTime } from 'utils/accessibility/formatAccessibleTime';
import { formatTimeWithPreposition } from 'utils/accessibility/formatTimeWithPreposition';
import { useDisplayTimezone } from 'utils/formatting/useDisplayTimezone';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { findOpeningChange } from 'utils/openingHours/findOpeningChange';
import { useCurrentMinute } from 'utils/useCurrentMinute';
import { useOpeningTimeText } from './useOpeningTimeText';

/** Continues the sentence started by the flag with the opening status, e.g. "Open" with "until 11 AM, again from 1 PM" */
export const useOpeningChangeText = (openingHours: TypeOpeningHoursFragment): string | null => {
    const { t, lang } = useTranslation();
    const timezone = useDisplayTimezone();
    const currentMinute = useCurrentMinute();
    const getOpeningTimeText = useOpeningTimeText();
    const openingChange =
        currentMinute === null ? null : findOpeningChange(openingHours, new Date(currentMinute), timezone);

    if (openingChange === null) {
        return null;
    }

    if (openingChange.type === 'opening') {
        return openingHours.status === TypeStoreOpeningStatusEnum.OpenSoon
            ? formatTimeWithPreposition(openingChange.openingTime, lang)
            : t('opens {{ when }}', { when: getOpeningTimeText(openingChange) });
    }

    const { closingTime, reopeningTime } = openingChange;

    if (openingHours.status === TypeStoreOpeningStatusEnum.ClosedSoon) {
        const atTime = formatTimeWithPreposition(closingTime, lang);

        return reopeningTime === null
            ? atTime
            : t('{{ atTime }}, again from {{ reopeningTime }}', {
                  atTime,
                  reopeningTime: formatAccessibleTime(reopeningTime, lang),
              });
    }

    const time = formatAccessibleTime(closingTime, lang);

    return reopeningTime === null
        ? t('until {{ time }}', { time })
        : t('until {{ time }}, again from {{ reopeningTime }}', {
              time,
              reopeningTime: formatAccessibleTime(reopeningTime, lang),
          });
};
