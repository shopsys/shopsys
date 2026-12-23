import { EmptyState } from 'components/Basic/EmptyState/EmptyState';
import { FilterIcon } from 'components/Basic/Icon/FilterIcon';
import { OrderIcon } from 'components/Basic/Icon/OrderIcon';
import { Button } from 'components/Forms/Button/Button';
import { LinkButton } from 'components/Forms/Button/LinkButton';
import { useDomainConfig } from 'components/providers/DomainConfigProvider';
import { TIDs } from 'cypress/tids';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { useCurrentFilterQuery } from 'utils/queryParams/useCurrentFilterQuery';
import { useUpdateFilterQuery } from 'utils/queryParams/useUpdateFilterQuery';
import { getInternationalizedStaticUrls } from 'utils/staticUrls/getInternationalizedStaticUrls';

/**
 * The empty state of a product list (a category, a brand, a flag, the search). When a filter in the URL hid all
 * products, it offers to clear the filter; without a filter the list itself has no products yet.
 */
export const FilteredProductsEmptyState: FC = () => {
    const { t } = useTranslation();
    const currentFilter = useCurrentFilterQuery();
    const { resetAllFilterQueries } = useUpdateFilterQuery();
    const { url } = useDomainConfig();
    const [catalogUrl] = getInternationalizedStaticUrls(['/catalog'], url);

    if (!currentFilter) {
        return (
            <EmptyState
                description={t('Check back later, or browse other products.')}
                icon={OrderIcon}
                title={t('There are no products here yet')}
            >
                <LinkButton href={catalogUrl} skeletonType="catalog">
                    {t('All categories')}
                </LinkButton>
            </EmptyState>
        );
    }

    return (
        <EmptyState
            description={t('Remove some of the filters to see more products.')}
            icon={FilterIcon}
            title={t('No products match the filter')}
        >
            <Button tid={TIDs.filtered_products_clear_filters_button} onClick={resetAllFilterQueries}>
                {t('Clear filters')}
            </Button>
        </EmptyState>
    );
};
