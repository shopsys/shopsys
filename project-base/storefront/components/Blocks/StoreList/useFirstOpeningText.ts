import { useOpeningTimeText } from 'components/Blocks/OpeningHours/useOpeningTimeText';
import { useDisplayTimezone } from 'utils/formatting/useDisplayTimezone';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { findOpeningChange, Opening } from 'utils/openingHours/findOpeningChange';
import { StoreOrPacketeryPoint } from 'utils/packetery/types';
import { useCurrentMinute } from 'utils/useCurrentMinute';

const compareOpenings = (first: Opening, second: Opening): number =>
    first.daysFromToday - second.daysFromToday || first.openingTime.localeCompare(second.openingTime);

/** Says when the first of the closed stores opens, null when it is not known */
export const useFirstOpeningText = (closedStores: StoreOrPacketeryPoint[]): string | null => {
    const { t } = useTranslation();
    const timezone = useDisplayTimezone();
    const currentMinute = useCurrentMinute();
    const getOpeningTimeText = useOpeningTimeText();

    if (currentMinute === null) {
        return null;
    }

    const [firstOpening] = closedStores
        .map(({ openingHours }) => findOpeningChange(openingHours, new Date(currentMinute), timezone))
        .filter((openingChange) => openingChange?.type === 'opening')
        .sort(compareOpenings);

    if (firstOpening === undefined) {
        return null;
    }

    const when = getOpeningTimeText(firstOpening);

    return closedStores.length === 1
        ? t('It opens {{ when }}.', { when })
        : t('The first ones open {{ when }}.', { when });
};
