import { ToggleSwitch } from 'components/Forms/ToggleSwitch/ToggleSwitch';
import { ChangeEvent } from 'react';
import { twJoin } from 'tailwind-merge';
import useTranslation from 'utils/i18n/useTranslationWrapper';

const OPEN_NOW_SWITCH_ID = 'store-list-open-now';

type StoreListToolbarProps = {
    /** Null when it is not known */
    storesCount: number | null;
    isLoadingStores: boolean;
    isSortedByDistance: boolean;
    isOpenNowFilterActive: boolean;
    onOpenNowFilterChange: (isOpenNowFilterActive: boolean) => void;
};

export const StoreListToolbar: FC<StoreListToolbarProps> = ({
    storesCount,
    isLoadingStores,
    isSortedByDistance,
    isOpenNowFilterActive,
    onOpenNowFilterChange,
}) => {
    const { t } = useTranslation();

    const getStoresCountText = () => {
        if (storesCount === null) {
            return isLoadingStores ? t('Loading stores…') : null;
        }

        return isSortedByDistance && storesCount > 1
            ? t('{{ count }} stores, nearest first', { count: storesCount })
            : t('{{ count }} stores', { count: storesCount });
    };
    const changeOpenNowFilter = (event: ChangeEvent<HTMLInputElement>) => onOpenNowFilterChange(event.target.checked);

    return (
        <div className="mt-2 flex items-center justify-between gap-2.5 py-1 text-sm">
            <p className={twJoin(storesCount === null && 'text-text-less')} role="status">
                {getStoresCountText()}
            </p>

            <div className="flex shrink-0 items-center gap-2">
                <label className="font-secondary cursor-pointer font-semibold" htmlFor={OPEN_NOW_SWITCH_ID}>
                    {t('Open now')}
                </label>
                <ToggleSwitch
                    ariaLabel={t('Open now')}
                    id={OPEN_NOW_SWITCH_ID}
                    name={OPEN_NOW_SWITCH_ID}
                    value={isOpenNowFilterActive}
                    onChange={changeOpenNowFilter}
                />
            </div>
        </div>
    );
};
