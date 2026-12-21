import { TIDs } from 'cypress/tids';
import { TypeAutocompleteFavoritesQuery } from 'graphql/requests/autocomplete/queries/AutocompleteFavoritesQuery.generated';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { AutocompleteBrands } from './AutocompleteBrands';
import { AutocompleteCategories } from './AutocompleteCategories';
import { AutocompleteColumns } from './AutocompleteColumns';
import { AutocompleteTips } from './AutocompleteTips';

type AutocompleteFavoritesProps = {
    favoritesData: TypeAutocompleteFavoritesQuery | undefined;
    onClosePopupCallback: () => void;
};

/**
 * The categories, brands and products that the administrator promotes, for an empty field and for a search without
 * results. The names of the sections say that they are recommendations, not what the search found.
 */
export const AutocompleteFavorites: FC<AutocompleteFavoritesProps> = ({ favoritesData, onClosePopupCallback }) => {
    const { t } = useTranslation();
    const { products = [], categories = [], brands = [] } = favoritesData?.autocompleteFavorites ?? {};

    return (
        <div data-tid={TIDs.layout_header_search_autocomplete_popup_favorites}>
            <AutocompleteColumns
                rightColumnOnPhone="afterFirstSection"
                leftColumn={
                    <>
                        <AutocompleteCategories
                            categories={categories}
                            title={t('Popular categories')}
                            onCategoryClick={onClosePopupCallback}
                        />
                        <AutocompleteBrands
                            brands={brands}
                            title={t('Popular brands')}
                            onBrandClick={onClosePopupCallback}
                        />
                    </>
                }
                rightColumn={<AutocompleteTips products={products} onProductClick={onClosePopupCallback} />}
            />
        </div>
    );
};
