import { TypeCompactProductFragment } from 'graphql/requests/products/fragments/CompactProductFragment.generated';
import { GtmProductListNameType } from 'gtm/enums/GtmProductListNameType';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { AutocompleteProducts } from './AutocompleteProducts';

type AutocompleteTipsProps = {
    products: TypeCompactProductFragment[];
    isDesktop: boolean;
    /**
     * Fewer tips than the usual number of products, when something else is above them
     */
    limit?: number;
    onProductClick: () => void;
};

/**
 * The products that the administrator promotes, for an empty field and for a search without products. The first one is
 * highlighted.
 */
export const AutocompleteTips: FC<AutocompleteTipsProps> = ({ products, isDesktop, limit, onProductClick }) => {
    const { t } = useTranslation();

    return (
        <AutocompleteProducts
            gtmProductListName={GtmProductListNameType.autocomplete_favorites}
            isDesktop={isDesktop}
            highlightFirstItemBadgeText={t('Top pick')}
            products={products.slice(0, limit)}
            title={t('Our tips')}
            onProductClick={onProductClick}
        />
    );
};
