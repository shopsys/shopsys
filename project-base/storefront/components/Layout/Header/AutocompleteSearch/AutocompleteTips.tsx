import { TypeCompactProductFragment } from 'graphql/requests/products/fragments/CompactProductFragment.generated';
import { GtmProductListNameType } from 'gtm/enums/GtmProductListNameType';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { AutocompleteProducts } from './AutocompleteProducts';

type AutocompleteTipsProps = {
    products: TypeCompactProductFragment[];
    onProductClick: () => void;
};

/**
 * The products that the administrator promotes, for an empty field and for a search without products.
 */
export const AutocompleteTips: FC<AutocompleteTipsProps> = ({ products, onProductClick }) => {
    const { t } = useTranslation();

    return (
        <AutocompleteProducts
            gtmProductListName={GtmProductListNameType.autocomplete_favorites}
            products={products}
            title={t('Our tips')}
            onProductClick={onProductClick}
        />
    );
};
