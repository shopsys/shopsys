import { TIDs } from 'cypress/tids';
import { TypeOpeningHoursFragment } from 'graphql/requests/stores/fragments/OpeningHoursFragment.generated';
import { twMergeCustom } from 'utils/twMerge';
import { OpeningStatus } from './OpeningStatus';
import { useOpeningChangeText } from './useOpeningChangeText';

type CurrentOpeningStatusProps = {
    openingHours: TypeOpeningHoursFragment;
};

/** The opening status together with its next change, e.g. "Closed – opens tomorrow at 8 AM" */
export const CurrentOpeningStatus: FC<CurrentOpeningStatusProps> = ({ openingHours, className }) => {
    const openingChangeText = useOpeningChangeText(openingHours);

    return (
        <div
            className={twMergeCustom('flex items-center gap-2 text-sm', className)}
            data-tid={TIDs.store_opening_status}
        >
            <OpeningStatus className="shrink-0" status={openingHours.status} />

            {openingChangeText !== null && <span>{openingChangeText}</span>}
        </div>
    );
};
