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
    AUTOCOMPLETE_PRODUCT_LIMIT,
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
    const products = mapConnectionEdges(productsSearch.edges)?.slice(0, AUTOCOMPLETE_PRODUCT_LIMIT) ?? [];
    const isWithResults = !!(categories.length || brands.length || articles.length || products.length);
    const isProductCountKnown = productsSearch.totalCount !== -1;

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
            <div className="flex flex-col gap-5">
                <AutocompleteNoResults
                    className="vl:px-5 vl:py-4"
                    description={noResultsDescription}
                    tid={TIDs.layout_header_search_autocomplete_popup_no_results}
                    title={t('No results for "{{searchString}}"', { searchString: autocompleteSearchQueryValue })}
                />

                {isWithFavorites && (
                    <AutocompleteFavorites favoritesData={favoritesData} onClosePopupCallback={onClosePopupCallback} />
                )}
            </div>
        );
    }

    return (
        <div className="flex flex-col gap-5">
            <AutocompleteColumns
                rightColumnOnPhone={products.length > 0 ? 'afterFirstSection' : 'unwrapped'}
                leftColumn={
                    <>
                        <AutocompleteCategories
                            categories={categories}
                            title={t('Categories')}
                            onCategoryClick={(category) => handleResultClick(GtmSectionType.category, category.name)}
                        />
                        <AutocompleteBrands
                            brands={brands}
                            title={t('Brands')}
                            onBrandClick={(brand) => handleResultClick(GtmSectionType.brand, brand.name)}
                        />
                        <AutocompleteArticles
                            articles={articles}
                            onArticleClick={(article) => handleResultClick(GtmSectionType.article, article.name)}
                        />
                    </>
                }
                rightColumn={
                    products.length > 0 ? (
                        <AutocompleteProducts
                            gtmProductListName={GtmProductListNameType.autocomplete_search_results}
                            products={products}
                            tid={TIDs.layout_header_search_autocomplete_popup_products}
                            title={
                                isProductCountKnown ? `${t('Products')} · ${productsSearch.totalCount}` : t('Products')
                            }
                            onProductClick={(product) => handleResultClick(GtmSectionType.product, product.fullName)}
                        />
                    ) : (
                        <div className="vl:flex vl:flex-col vl:gap-5 contents">
                            <AutocompleteNoResults
                                className="vl:order-none order-first"
                                title={t('No products for "{{searchString}}"', {
                                    searchString: autocompleteSearchQueryValue,
                                })}
                                description={noProductsDescription}
                            />

                            {isWithTips && <AutocompleteTips products={tips} onProductClick={onClosePopupCallback} />}
                        </div>
                    )
                }
            />

            <AutocompleteAllResultsLink searchQuery={autocompleteSearchQueryValue} onSearch={onSearch} />
        </div>
    );
};
