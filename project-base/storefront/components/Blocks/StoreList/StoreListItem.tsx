import { TIDs } from 'cypress/tids';
import { AnimatePresence } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { getPickupDate } from 'utils/openingHours/getPickupDate';
import { StoreOrPacketeryPoint } from 'utils/packetery/types';
import { twMergeCustom } from 'utils/twMerge';
import { StoreExpandedInfo } from './StoreExpandedInfo';
import { StoreInfoToggleButton } from './StoreInfoToggleButton';
import { StoreSummary } from './StoreSummary';

type StoreListItemProps = {
    store: StoreOrPacketeryPoint;
    isSelected: boolean;
    isDistanceFromSearchText: boolean;
    mode?: 'default' | 'selectOnItemClick';
    unknownDeliveryDateExplanation?: string;
    onSelectStoreCallback?: (storeUuid: string | null) => void;
    onToggleStoreCallback?: (storeUuid: string | null) => void;
};

export const StoreListItem: FC<StoreListItemProps> = ({
    store,
    isSelected,
    isDistanceFromSearchText,
    mode = 'default',
    unknownDeliveryDateExplanation,
    onSelectStoreCallback,
    onToggleStoreCallback,
}) => {
    const isSelectionMode = mode === 'selectOnItemClick' && onSelectStoreCallback !== undefined;
    const [isExpanded, setIsExpanded] = useState(!isSelectionMode && isSelected);
    const { t } = useTranslation();
    const itemRef = useRef<HTMLDivElement>(null);
    const storeInfoId = `store-info-${store.slug.replace(/\//g, '-')}`;
    const distance = store.distance;
    const pickupDate = getPickupDate(store.expectedDeliveryDate);

    useEffect(() => {
        if (!isSelectionMode) {
            setIsExpanded(isSelected);
        }
    }, [isSelected, isSelectionMode]);

    useEffect(() => {
        if (isExpanded && itemRef.current) {
            const timeoutId = setTimeout(() => {
                itemRef.current?.scrollIntoView({
                    behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
                    block: 'nearest',
                    inline: 'end',
                });
            }, 100);
            return () => clearTimeout(timeoutId);
        }

        return undefined;
    }, [isExpanded]);

    const toggleStoreInfoHandler = () => {
        setIsExpanded(!isExpanded);

        if (!isSelectionMode) {
            onToggleStoreCallback?.(isExpanded ? null : store.identifier);
        }
    };

    const selectStoreHandler = () => {
        onSelectStoreCallback?.(store.identifier);
    };
    const runSummaryAction = isSelectionMode ? selectStoreHandler : toggleStoreInfoHandler;
    const summaryClickHandler = (event: React.MouseEvent<HTMLDivElement>) => {
        event.stopPropagation();
        runSummaryAction();
    };
    const summaryKeyDownHandler = (event: React.KeyboardEvent<HTMLDivElement>) => {
        if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            runSummaryAction();
        }
    };
    const formattedDistance =
        distance !== null && distance !== undefined
            ? isDistanceFromSearchText
                ? t('{{ distance }} km away', {
                      distance: (distance / 1000).toFixed(0),
                  })
                : t('{{ distance }} km from you', {
                      distance: (distance / 1000).toFixed(0),
                  })
            : null;

    return (
        <div
            data-tid={`${TIDs.store_list_item_}${store.identifier}`}
            ref={itemRef}
            className={twMergeCustom(
                'bg-background-more hover:border-border-brand hover:bg-background-default has-focus-visible:border-border-brand has-focus-visible:bg-background-default relative rounded-xl border border-transparent text-left transition-colors',
                // below the search sticking to the top of the popup
                isSelectionMode && 'max-vl:scroll-mt-16',
                isExpanded && 'border-border-less bg-background-default',
                isSelected && 'border-border-brand bg-background-default',
            )}
        >
            <StoreSummary
                formattedDistance={formattedDistance}
                isExpanded={isExpanded}
                isSelected={isSelected}
                isSelectionMode={isSelectionMode}
                pickupDate={pickupDate}
                store={store}
                storeInfoId={storeInfoId}
                unknownDeliveryDateExplanation={unknownDeliveryDateExplanation}
                onClick={summaryClickHandler}
                onKeyDown={summaryKeyDownHandler}
            />

            {isSelectionMode && (
                <StoreInfoToggleButton
                    isExpanded={isExpanded}
                    store={store}
                    storeInfoId={storeInfoId}
                    onClick={toggleStoreInfoHandler}
                />
            )}

            <div id={storeInfoId}>
                <AnimatePresence initial={false}>
                    {isExpanded && (
                        <StoreExpandedInfo
                            isDescriptionVisible={isSelectionMode}
                            isSelected={isSelected}
                            keyName={storeInfoId}
                            pickupDate={pickupDate}
                            shouldShowSelectButton={onSelectStoreCallback !== undefined && !isSelectionMode}
                            store={store}
                            onSelectStoreCallback={onSelectStoreCallback}
                        />
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
};
