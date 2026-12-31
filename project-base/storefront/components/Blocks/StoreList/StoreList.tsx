import { TIDs } from 'cypress/tids';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { StoreOrPacketeryPoint } from 'utils/packetery/types';
import { StoreListItem } from './StoreListItem';

type StoreListProps = {
    stores: StoreOrPacketeryPoint[];
    selectedStoreUuid: string | null;
    isDistanceFromSearchText: boolean;
    itemMode?: 'default' | 'selectOnItemClick';
    unknownDeliveryDateExplanation?: string;
    onSelectStoreCallback?: (storeUuid: string | null) => void;
    onToggleStoreCallback?: (storeUuid: string | null) => void;
};

export const StoreList: FC<StoreListProps> = ({
    stores,
    selectedStoreUuid,
    isDistanceFromSearchText,
    itemMode,
    unknownDeliveryDateExplanation,
    onSelectStoreCallback,
    onToggleStoreCallback,
}) => {
    const { t } = useTranslation();
    const isSelectionMode = itemMode === 'selectOnItemClick';

    return (
        <div
            aria-label={isSelectionMode ? t('Stores') : undefined}
            className="mt-2 flex flex-col gap-2"
            data-tid={TIDs.store_list}
            role={isSelectionMode ? 'radiogroup' : undefined}
        >
            {stores.map((store) => (
                <StoreListItem
                    key={store.identifier}
                    unknownDeliveryDateExplanation={unknownDeliveryDateExplanation}
                    isDistanceFromSearchText={isDistanceFromSearchText}
                    isSelected={store.identifier === selectedStoreUuid}
                    mode={itemMode}
                    store={store}
                    onSelectStoreCallback={onSelectStoreCallback}
                    onToggleStoreCallback={onToggleStoreCallback}
                />
            ))}
        </div>
    );
};
