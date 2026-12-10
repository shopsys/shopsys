import { EmptyState } from 'components/Basic/EmptyState/EmptyState';
import { SearchIcon } from 'components/Basic/Icon/SearchIcon';
import { Pagination } from 'components/Blocks/Pagination/Pagination';
import { FilteredProductsEmptyState } from 'components/Blocks/Product/FilteredProductsEmptyState/FilteredProductsEmptyState';
import { ProductsList } from 'components/Blocks/Product/ProductsList/ProductsList';
import { productListTwClass } from 'components/Blocks/Product/ProductsList/productsListConstants';
import { SkeletonModuleProductListItem } from 'components/Blocks/Skeleton/SkeletonModuleProductListItem';
import { DEFAULT_PAGE_SIZE } from 'config/constants';
import { TypeSearchResultsConnectionFragment } from 'graphql/requests/search/fragments/SearchResultsConnectionFragment.generated';
import { GtmMessageOriginType } from 'gtm/enums/GtmMessageOriginType';
import { GtmProductListNameType } from 'gtm/enums/GtmProductListNameType';
import { useGtmPaginatedProductListViewEvent } from 'gtm/utils/pageReadyEvents/productList/useGtmPaginatedProductListViewEvent';
import { createEmptyArray } from 'utils/arrays/createEmptyArray';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { getMappedProducts } from 'utils/mappers/products';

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

    useGtmPaginatedProductListViewEvent(searchResultProducts, GtmProductListNameType.search_results);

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
                            gtmProductListName={GtmProductListNameType.search_results}
                            isLoadingMoreProducts={isLoadingMoreSearchProducts}
                            products={searchResultProducts}
                            totalCount={searchProductsData.totalCount}
                        />
                    )}

                    {!isWithProductsShown && !noProductsFound && <FilteredProductsEmptyState />}

                    {noProductsFound && (
                        <EmptyState
                            description={t('Check the spelling or try a more general word.')}
                            icon={SearchIcon}
                            title={t('No products matched your search')}
                        />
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
