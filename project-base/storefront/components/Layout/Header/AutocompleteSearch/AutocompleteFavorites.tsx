import { TIDs } from 'cypress/tids';
import { TypeAutocompleteFavoritesQuery } from 'graphql/requests/autocomplete/queries/AutocompleteFavoritesQuery.generated';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { AutocompleteBrands } from './AutocompleteBrands';
import { AutocompleteCategories } from './AutocompleteCategories';
import { AutocompleteColumns } from './AutocompleteColumns';
import { AutocompleteProductsSkeleton, AutocompleteSideColumnSkeleton } from './AutocompleteSkeleton';
import { AutocompleteTips } from './AutocompleteTips';
import { AUTOCOMPLETE_REDUCED_TIPS_LIMIT } from './constants';

type AutocompleteFavoritesProps = {
    favoritesData: TypeAutocompleteFavoritesQuery | undefined;
    /**
     * Holds the place of the favorites, so the popup does not grow under the recent searches when they load
     */
    areFavoritesLoading?: boolean;
    isDesktop: boolean;
    onClosePopupCallback: () => void;
};

/**
 * The categories, brands and products that the administrator promotes, for an empty field and for a search without
 * results. The names of the sections say that they are recommendations, not what the search found. The children (the
 * recent searches or the message about no results) are above the tips.
 */
export const AutocompleteFavorites: FC<AutocompleteFavoritesProps> = ({
    favoritesData,
    areFavoritesLoading,
    isDesktop,
    onClosePopupCallback,
    children,
}) => {
    const { t } = useTranslation();
    const { products = [], categories = [], brands = [] } = favoritesData?.autocompleteFavorites ?? {};

    return (
        <div data-tid={TIDs.layout_header_search_autocomplete_popup_favorites}>
            <AutocompleteColumns
                mainColumn={
                    <>
                        {children}

                        {areFavoritesLoading ? (
                            <AutocompleteProductsSkeleton />
                        ) : (
                            <AutocompleteTips
                                isDesktop={isDesktop}
                                limit={children ? AUTOCOMPLETE_REDUCED_TIPS_LIMIT : undefined}
                                products={products}
                                onProductClick={onClosePopupCallback}
                            />
                        )}
                    </>
                }
                sideColumn={
                    areFavoritesLoading ? (
                        <AutocompleteSideColumnSkeleton />
                    ) : (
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
                    )
                }
            />
        </div>
    );
};
