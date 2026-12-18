import { EmptyState } from 'components/Basic/EmptyState/EmptyState';
import { FilterIcon } from 'components/Basic/Icon/FilterIcon';
import { Button } from 'components/Forms/Button/Button';
import { TIDs } from 'cypress/tids';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { useCurrentFilterQuery } from 'utils/queryParams/useCurrentFilterQuery';
import { useUpdateFilterQuery } from 'utils/queryParams/useUpdateFilterQuery';

export const FilteredProductsEmptyState: FC = () => {
    const { t } = useTranslation();
    const currentFilter = useCurrentFilterQuery();
    const { resetAllFilterQueries } = useUpdateFilterQuery();

    return (
        <EmptyState
            description={t('Try removing some of the filters to see more products.')}
            icon={FilterIcon}
            title={t('No results match the filter')}
        >
            {/* Lists without a filter in the URL reuse this state, and there the button would have nothing to clear. */}
            {!!currentFilter && (
                <Button
                    size="small"
                    tid={TIDs.filtered_products_clear_filters_button}
                    variant="outline"
                    onClick={resetAllFilterQueries}
                >
                    {t('Clear filters')}
                </Button>
            )}
        </EmptyState>
    );
};
