import { Pagination } from 'components/Blocks/Pagination/Pagination';
import { ProductsList } from 'components/Blocks/Product/ProductsList/ProductsList';
import { productListTwClass } from 'components/Blocks/Product/ProductsList/productsListConstants';
import { SkeletonModuleProductListItem } from 'components/Blocks/Skeleton/SkeletonModuleProductListItem';
import { DEFAULT_PAGE_SIZE } from 'config/constants';
import { TypeSearchResultsConnectionFragment } from 'graphql/requests/search/fragments/SearchResultsConnectionFragment.generated';
import { GtmMessageOriginType } from 'gtm/enums/GtmMessageOriginType';
import { GtmProductListNameType } from 'gtm/enums/GtmProductListNameType';
import { useGtmPaginatedProductListViewEvent } from 'gtm/utils/pageReadyEvents/productList/useGtmPaginatedProductListViewEvent';
import Trans from 'next-translate/Trans';
import { createEmptyArray } from 'utils/arrays/createEmptyArray';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { getMappedProducts } from 'utils/mappers/products';
import { useCurrentSearchSourceQuery } from 'utils/queryParams/useCurrentSearchSourceQuery';
import { RECENT_SEARCH_SOURCE } from 'utils/search/recentSearches';

type SearchProductsContentProps = {
    areSearchProductsFetching: boolean;
    isLoadingMoreSearchProducts: boolean;
    searchProductsData: TypeSearchResultsConnectionFragment;
};

export const SearchProductsContent: FC<SearchProductsContentProps> = ({
    areSearchProductsFetching,
    isLoadingMoreSearchProducts,
    searchProductsData,
}) => {
    const { t } = useTranslation();
    const searchResultProducts = getMappedProducts(searchProductsData.edges);
    const isRecentSearch = useCurrentSearchSourceQuery() === RECENT_SEARCH_SOURCE;
    const gtmProductListName = isRecentSearch
        ? GtmProductListNameType.search_results_recent_search
        : GtmProductListNameType.search_results;

    useGtmPaginatedProductListViewEvent(searchResultProducts, gtmProductListName);

    const isWithProductsShown = !!searchProductsData.totalCount;
    const noProductsFound = parseFloat(searchProductsData.productFilterOptions.maximalPrice) === 0;

    return (
        <>
            {areSearchProductsFetching && (
                <div className={productListTwClass}>
                    {createEmptyArray(DEFAULT_PAGE_SIZE).map((_, index) => (
                        <SkeletonModuleProductListItem key={index} />
                    ))}
                </div>
            )}

            {!areSearchProductsFetching && searchResultProducts && (
                <>
                    {isWithProductsShown && (
                        <ProductsList
                            areProductsFetching={areSearchProductsFetching}
                            gtmMessageOrigin={GtmMessageOriginType.other}
                            gtmProductListName={gtmProductListName}
                            isLoadingMoreProducts={isLoadingMoreSearchProducts}
                            products={searchResultProducts}
                            totalCount={searchProductsData.totalCount}
                        />
                    )}

                    {!isWithProductsShown && !noProductsFound && (
                        <div className="p-12 text-center">
                            <div className="mb-5">
                                <strong>{t('No results match the filter')}</strong>
                            </div>
                            <div>
                                <Trans components={{ 0: <br /> }} i18nKey="ProductsNoResults" />
                            </div>
                        </div>
                    )}

                    {noProductsFound && (
                        <div className="p-12 text-center">
                            <div className="mb-5">
                                <strong>{t('No products matched your search')}</strong>
                            </div>
                        </div>
                    )}
                </>
            )}

            <Pagination
                hasNextPage={searchProductsData.pageInfo.hasNextPage}
                isWithLoadMore={!areSearchProductsFetching}
                totalCount={searchProductsData.totalCount}
            />
        </>
    );
};
