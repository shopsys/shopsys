import { Checkbox } from 'components/Forms/Checkbox/Checkbox';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { useCurrentFilterQuery } from 'utils/queryParams/useCurrentFilterQuery';
import { useUpdateFilterQuery } from 'utils/queryParams/useUpdateFilterQuery';

type FilterGroupInStockProps = {
    inStockCount: number;
    idPrefix?: string;
};

export const FilterGroupInStock: FC<FilterGroupInStockProps> = ({ inStockCount, idPrefix = '' }) => {
    const { t } = useTranslation();

    const currentFilter = useCurrentFilterQuery();
    const { updateFilterInStockQuery } = useUpdateFilterQuery();
    const isChecked = !!currentFilter?.onlyInStock;
    const isDisabled = inStockCount === 0 && !isChecked;
    const hasSuccessLabel = !isChecked && !isDisabled;

    return (
        // the first row of the filter, without a heading: below vl it needs its own space under the drawer header
        <div className="vl:pt-0 vl:pb-5 pt-2.5 pb-4">
            <Checkbox
                aria-label={t('Filter by in stock', { ns: 'accessibility' })}
                count={inStockCount}
                disabled={isDisabled}
                id={`${idPrefix}onlyInStock`}
                label={t('In stock')}
                labelWrapperClassName={hasSuccessLabel ? 'text-text-success' : undefined}
                name="onlyInStock"
                value={isChecked}
                onChange={() => updateFilterInStockQuery(!isChecked)}
            />
        </div>
    );
};
