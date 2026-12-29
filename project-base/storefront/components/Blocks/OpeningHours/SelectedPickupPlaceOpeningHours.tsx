import { OpeningHours } from 'components/Blocks/OpeningHours/OpeningHours';
import { useEffect, useState } from 'react';
import { useDisplayTimezone } from 'utils/formatting/useDisplayTimezone';
import { getCurrentPickupPlaceOpeningHours } from 'utils/packetery/getCurrentPickupPlaceOpeningHours';
import { StoreOrPacketeryPoint } from 'utils/packetery/types';
import { useRefetchOnTabFocus } from 'utils/useRefetchOnTabFocus';

type SelectedPickupPlaceOpeningHoursProps = {
    openingHours: StoreOrPacketeryPoint['openingHours'];
    className?: string;
    variant?: 'default' | 'compact';
};

/**
 * A selected Packeta point stays in the browser storage as it was at the time of the selection.
 * Its opening status and dates are therefore evaluated again when shown, stores have them up to date from the API.
 */
export const SelectedPickupPlaceOpeningHours: FC<SelectedPickupPlaceOpeningHoursProps> = ({
    openingHours,
    ...openingHoursProps
}) => {
    const timezone = useDisplayTimezone();
    const [now, setNow] = useState(() => new Date());

    const isPacketeryPoint = 'exceptionDays' in openingHours;
    const currentOpeningHours = isPacketeryPoint
        ? getCurrentPickupPlaceOpeningHours(openingHours, now, timezone)
        : openingHours;

    const refreshNow = () => setNow(new Date());

    // the customer can change the pickup place long after the component was first shown
    useEffect(refreshNow, [openingHours]);

    useRefetchOnTabFocus(refreshNow);

    return <OpeningHours openingHours={currentOpeningHours} {...openingHoursProps} />;
};
