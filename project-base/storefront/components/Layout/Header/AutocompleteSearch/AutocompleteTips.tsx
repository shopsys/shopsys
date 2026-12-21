import { TypeCompactProductFragment } from 'graphql/requests/products/fragments/CompactProductFragment.generated';
import { GtmProductListNameType } from 'gtm/enums/GtmProductListNameType';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { AutocompleteProducts } from './AutocompleteProducts';

type AutocompleteTipsProps = {
    products: TypeCompactProductFragment[];
    /**
     * Without the limit all tips of the administrator show
     */
    limit?: number;
    onProductClick: () => void;
};

/**
 * The products that the administrator promotes, for an empty field and for a search without products. The first one is
 * highlighted.
 */
export const AutocompleteTips: FC<AutocompleteTipsProps> = ({ products, limit, onProductClick }) => {
    const { t } = useTranslation();

    return (
        <AutocompleteProducts
            gtmProductListName={GtmProductListNameType.autocomplete_favorites}
            highlightFirstItemBadgeText={t('Top pick')}
            products={products.slice(0, limit)}
            title={t('Our tips')}
            onProductClick={onProductClick}
        />
    );
};
