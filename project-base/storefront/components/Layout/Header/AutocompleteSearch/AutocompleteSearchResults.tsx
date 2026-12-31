import { TIDs } from 'cypress/tids';
import { TypeAutocompleteFavoritesQuery } from 'graphql/requests/autocomplete/queries/AutocompleteFavoritesQuery.generated';
import { TypeAutocompleteSearchQuery } from 'graphql/requests/search/queries/AutocompleteSearchQuery.generated';
import { GtmProductListNameType } from 'gtm/enums/GtmProductListNameType';
import { GtmSectionType } from 'gtm/enums/GtmSectionType';
import { onGtmAutocompleteResultClickEventHandler } from 'gtm/handlers/onGtmAutocompleteResultClickEventHandler';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { mapConnectionEdges } from 'utils/mappers/connection';
import { AutocompleteAllResultsLink } from './AutocompleteAllResultsLink';
import { AutocompleteArticles } from './AutocompleteArticles';
import { AutocompleteBrands } from './AutocompleteBrands';
import { AutocompleteCategories } from './AutocompleteCategories';
import { AutocompleteColumns } from './AutocompleteColumns';
import { AutocompleteFavorites } from './AutocompleteFavorites';
import { AutocompleteNoResults } from './AutocompleteNoResults';
import { AutocompleteProducts } from './AutocompleteProducts';
import { AutocompleteTips } from './AutocompleteTips';
import {
    AUTOCOMPLETE_ARTICLE_LIMIT,
    AUTOCOMPLETE_BRAND_LIMIT,
    AUTOCOMPLETE_CATEGORY_LIMIT,
    AUTOCOMPLETE_REDUCED_TIPS_LIMIT,
} from './constants';

type AutocompleteSearchResultsProps = {
    autocompleteSearchResults: TypeAutocompleteSearchQuery;
    autocompleteSearchQueryValue: string;
    favoritesData: TypeAutocompleteFavoritesQuery | undefined;
    isDesktop: boolean;
    onClosePopupCallback: () => void;
    onSearch: (query: string) => void;
};

export const AutocompleteSearchResults: FC<AutocompleteSearchResultsProps> = ({
    autocompleteSearchResults,
    autocompleteSearchQueryValue,
    favoritesData,
    isDesktop,
    onClosePopupCallback,
    onSearch,
}) => {
    const { t } = useTranslation();
    const { articlesSearch, brandSearch, categoriesSearch, productsSearch } = autocompleteSearchResults;

    const categories = mapConnectionEdges(categoriesSearch.edges)?.slice(0, AUTOCOMPLETE_CATEGORY_LIMIT) ?? [];
    const brands = brandSearch.slice(0, AUTOCOMPLETE_BRAND_LIMIT);
    const articles = articlesSearch.slice(0, AUTOCOMPLETE_ARTICLE_LIMIT);
    const products = mapConnectionEdges(productsSearch.edges) ?? [];
    // the search service may not know the total, then it is negative
    const isWithTotalProductCount = productsSearch.totalCount >= 0;
    const productsTitle = isWithTotalProductCount ? `${t('Products')} (${productsSearch.totalCount})` : t('Products');
    const isWithResults = !!(categories.length || brands.length || articles.length || products.length);

    const {
        products: tips = [],
        categories: favoriteCategories = [],
        brands: favoriteBrands = [],
    } = favoritesData?.autocompleteFavorites ?? {};
    const isWithFavorites = !!(tips.length || favoriteCategories.length || favoriteBrands.length);
    // a phone has no room for the tips under the other results, so only the desktop offers them
    const isWithTips = isDesktop && tips.length > 0;

    // each description hands over to what is below the band only when there is something to offer
    const noResultsDescription = isWithFavorites
        ? t('Check the spelling or try a more general term. Or try these instead:')
        : t('Check the spelling or try a more general term.');
    const noProductsDescription = isWithTips
        ? t('Take a look at the other results, or try our tips:')
        : t('Take a look at the other results.');

    const handleResultClick = (sectionType: GtmSectionType, resultName: string) => {
        onGtmAutocompleteResultClickEventHandler(autocompleteSearchQueryValue, sectionType, resultName);
        onClosePopupCallback();
    };

    if (!isWithResults) {
        return (
            <AutocompleteFavorites
                favoritesData={favoritesData}
                isDesktop={isDesktop}
                onClosePopupCallback={onClosePopupCallback}
            >
                <AutocompleteNoResults
                    description={noResultsDescription}
                    tid={TIDs.layout_header_search_autocomplete_popup_no_results}
                    title={t('No results for "{{searchString}}"', { searchString: autocompleteSearchQueryValue })}
                />
            </AutocompleteFavorites>
        );
    }

    const allResultsLink = (
        <AutocompleteAllResultsLink
            isDesktop={isDesktop}
            searchQuery={autocompleteSearchQueryValue}
            onSearch={onSearch}
        />
    );

    return (
        <div className="flex flex-col gap-5">
            <AutocompleteColumns
                mainColumn={
                    products.length > 0 ? (
                        <AutocompleteProducts
                            action={isDesktop && allResultsLink}
                            gtmProductListName={GtmProductListNameType.autocomplete_search_results}
                            isDesktop={isDesktop}
                            products={products}
                            searchQuery={autocompleteSearchQueryValue}
                            tid={TIDs.layout_header_search_autocomplete_popup_products}
                            title={productsTitle}
                            onProductClick={(product) => handleResultClick(GtmSectionType.product, product.fullName)}
                        />
                    ) : (
                        <>
                            <AutocompleteNoResults
                                action={isDesktop && allResultsLink}
                                description={noProductsDescription}
                                title={t('No products for "{{searchString}}"', {
                                    searchString: autocompleteSearchQueryValue,
                                })}
                            />

                            {isWithTips && (
                                <AutocompleteTips
                                    isDesktop={isDesktop}
                                    limit={AUTOCOMPLETE_REDUCED_TIPS_LIMIT}
                                    products={tips}
                                    onProductClick={onClosePopupCallback}
                                />
                            )}
                        </>
                    )
                }
                sideColumn={
                    <>
                        <AutocompleteCategories
                            categories={categories}
                            searchQuery={autocompleteSearchQueryValue}
                            title={t('Categories')}
                            onCategoryClick={(category) => handleResultClick(GtmSectionType.category, category.name)}
                        />
                        <AutocompleteBrands
                            brands={brands}
                            searchQuery={autocompleteSearchQueryValue}
                            title={t('Brands')}
                            onBrandClick={(brand) => handleResultClick(GtmSectionType.brand, brand.name)}
                        />
                        <AutocompleteArticles
                            articles={articles}
                            searchQuery={autocompleteSearchQueryValue}
                            onArticleClick={(article) => handleResultClick(GtmSectionType.article, article.name)}
                        />
                    </>
                }
            />

            {!isDesktop && allResultsLink}
        </div>
    );
};
