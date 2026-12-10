import { EmptyState } from 'components/Basic/EmptyState/EmptyState';
import { FilterIcon } from 'components/Basic/Icon/FilterIcon';
import useTranslation from 'utils/i18n/useTranslationWrapper';

export const CategoryDetailContentMessage: FC = () => {
    const { t } = useTranslation();

    return (
        <EmptyState
            description={t('Try removing some of the filters to see more products.')}
            icon={FilterIcon}
            title={t('No results match the filter')}
        />
    );
};
