import { ToggleSwitch } from 'components/Forms/ToggleSwitch/ToggleSwitch';
import { ChangeEvent } from 'react';
import useTranslation from 'utils/i18n/useTranslationWrapper';

const OPEN_NOW_SWITCH_ID = 'store-list-open-now';

type StoreListToolbarProps = {
    /** Null when the count is not known yet */
    storesCount: number | null;
    isSortedByDistance: boolean;
    isOpenNowFilterActive: boolean;
    onOpenNowFilterChange: (isOpenNowFilterActive: boolean) => void;
};

export const StoreListToolbar: FC<StoreListToolbarProps> = ({
    storesCount,
    isSortedByDistance,
    isOpenNowFilterActive,
    onOpenNowFilterChange,
}) => {
    const { t } = useTranslation();

    const getStoresCountText = (count: number) => {
        if (isOpenNowFilterActive) {
            return t('{{ count }} open stores', { count });
        }

        return isSortedByDistance ? t('{{ count }} stores by distance', { count }) : t('{{ count }} stores', { count });
    };
    const changeOpenNowFilter = (event: ChangeEvent<HTMLInputElement>) => onOpenNowFilterChange(event.target.checked);

    return (
        <div className="mt-4 mb-1.5 flex items-center justify-between gap-2.5 text-sm">
            <p aria-live="polite">{storesCount !== null && getStoresCountText(storesCount)}</p>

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
