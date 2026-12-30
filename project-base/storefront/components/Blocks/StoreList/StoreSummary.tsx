import { ArrowIcon } from 'components/Basic/Icon/ArrowIcon';
import { ExpectedDeliveryDateInfo } from 'components/Blocks/ExpectedDeliveryDateInfo/ExpectedDeliveryDateInfo';
import { OpeningStatusRow } from 'components/Blocks/OpeningHours/OpeningStatusRow';
import { TIDs } from 'cypress/tids';
import { type KeyboardEvent, type MouseEvent } from 'react';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { StoreOrPacketeryPoint } from 'utils/packetery/types';
import { twMergeCustom } from 'utils/twMerge';

type StoreSummaryProps = {
    store: StoreOrPacketeryPoint;
    storeInfoId: string;
    pickupDate: Date | null | undefined;
    formattedDistance: string | null;
    isExpanded: boolean;
    isSelected: boolean;
    isSelectionMode: boolean;
    unknownDeliveryDateExplanation?: string;
    onClick: (event: MouseEvent<HTMLDivElement>) => void;
    onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => void;
};

export const StoreSummary: FC<StoreSummaryProps> = ({
    store,
    storeInfoId,
    pickupDate,
    formattedDistance,
    isExpanded,
    isSelected,
    isSelectionMode,
    unknownDeliveryDateExplanation,
    onClick,
    onKeyDown,
}) => {
    const { t } = useTranslation();
    const title = isSelectionMode ? t('Select store') : isExpanded ? t('Collapse store info') : t('Expand store info');

    return (
        // biome-ignore lint/a11y: The summary behaves as a radio in pickup selection mode and as an expandable button on the stores page.
        <div
            aria-checked={isSelectionMode ? isSelected : undefined}
            aria-controls={storeInfoId}
            aria-expanded={isSelectionMode ? undefined : isExpanded}
            className="vl:px-5 relative flex cursor-pointer items-start gap-3 px-4 py-3 text-left outline-hidden"
            data-tid={isSelectionMode ? TIDs.store_select_button : undefined}
            role={isSelectionMode ? 'radio' : 'button'}
            tabIndex={0}
            title={title}
            onClick={onClick}
            onKeyDown={onKeyDown}
        >
            {isSelectionMode && <StoreSelectionIndicator isSelected={isSelected} />}

            <div className="flex min-w-0 flex-1 flex-col gap-1">
                <div className="flex justify-between gap-3 pr-9">
                    <span className="font-secondary text-md/5 font-semibold">{store.name}</span>

                    {formattedDistance !== null && (
                        <span className="text-text-less text-xs/5 whitespace-nowrap">{formattedDistance}</span>
                    )}
                </div>

                <p className="pr-8 text-xs/4">
                    {store.street}, {store.postcode} {store.city}
                </p>

                {store.expectedDeliveryDate !== undefined && (
                    <ExpectedDeliveryDateInfo
                        isPersonalPickup
                        className="font-default text-xs/4"
                        expectedDeliveryDate={store.expectedDeliveryDate}
                        unknownDeliveryDateExplanation={unknownDeliveryDateExplanation}
                    />
                )}

                <OpeningStatusRow className="mt-1" openingHours={store.openingHours} pickupDate={pickupDate} />
            </div>

            {!isSelectionMode && (
                <ArrowIcon
                    aria-hidden="true"
                    className={twMergeCustom(
                        'vl:right-5 text-icon-less absolute top-3 right-4 size-6 transition motion-reduce:transition-none',
                        isExpanded && 'rotate-180',
                    )}
                />
            )}
        </div>
    );
};

const StoreSelectionIndicator: FC<{ isSelected: boolean }> = ({ isSelected }) => (
    <span
        aria-hidden="true"
        className={twMergeCustom(
            'bg-input-bg-default flex size-5 min-w-5 rounded-full border-2 p-1.25 transition',
            isSelected ? 'border-input-border-active bg-input-fill' : 'border-input-border-default',
        )}
    >
        <span
            className={twMergeCustom(
                'bg-icon-inverted h-full w-full rounded-full opacity-0 transition',
                isSelected && 'opacity-100',
            )}
        />
    </span>
);
