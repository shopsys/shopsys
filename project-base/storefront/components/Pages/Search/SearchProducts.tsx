import { EmptyState } from 'components/Basic/EmptyState/EmptyState';
import { SearchIcon } from 'components/Basic/Icon/SearchIcon';
import { FilteredProductsWrapper } from 'components/Blocks/FilteredProductsWrapper/FilteredProductsWrapper';
import { DeferredFilterPanel } from 'components/Blocks/Product/Filter/DeferredFilterPanel';
import { DeferredFilterSelectedParameters } from 'components/Blocks/Product/Filter/DeferredFilterSelectedParameters';
import { PRODUCT_LIST_HEADING_ELEMENT_ID } from 'components/Blocks/Product/Filter/filterElementIds';
import { ProductsCount } from 'components/Blocks/Product/ProductsList/ProductsCount';
import { DeferredFilterAndSortingBar } from 'components/Blocks/SortingBar/DeferredFilterAndSortingBar';
import { Webline } from 'components/Layout/Webline/Webline';
import { useDomainConfig } from 'components/providers/DomainConfigProvider';
import { PaginationProvider } from 'components/providers/PaginationProvider';
import { TIDs } from 'cypress/tids';
import { TypeSearchResultsConnectionFragment } from 'graphql/requests/search/fragments/SearchResultsConnectionFragment.generated';
import { TypeProductOrderingModeEnum } from 'graphql/types';
import { useRef } from 'react';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { useCurrentSearchStringQuery } from 'utils/queryParams/useCurrentSearchStringQuery';
import { getInternationalizedStaticUrls } from 'utils/staticUrls/getInternationalizedStaticUrls';
import { SearchProductsContent } from './SearchProductsContent';
import { isSearchWithoutAnyProducts, useSearchProductsData } from './searchUtils';

type SearchProductsProps = {
    searchProductsDataFromMainQuery?: TypeSearchResultsConnectionFragment;
};

export const SearchProducts: FC<SearchProductsProps> = ({ searchProductsDataFromMainQuery }) => {
    const { t } = useTranslation();
    const paginationScrollTargetRef = useRef<HTMLDivElement>(null);
    const { url } = useDomainConfig();
    const [searchUrl] = getInternationalizedStaticUrls(['/search'], url);
    const searchString = useCurrentSearchStringQuery();

    const { searchProductsData, areSearchProductsFetching, isLoadingMoreSearchProducts } = useSearchProductsData({
        searchProductsDataFromMainQuery,
    });

    if (!searchProductsData) {
        return null;
    }

    // other results (articles, brands, categories) were found above, so the filter and sorting would be noise here
    if (isSearchWithoutAnyProducts(searchProductsData)) {
        return (
            <Webline>
                <EmptyState
                    description={t('Continue with the results above.')}
                    icon={SearchIcon}
                    tid={TIDs.search_no_products}
                    title={t('No products matched "{{searchString}}"', { searchString })}
                />
            </Webline>
        );
    }

    return (
        <div>
            <Webline className="mb-2 flex flex-wrap items-baseline gap-x-3">
                <p className="h5 scroll-mt-fixed-header" id={PRODUCT_LIST_HEADING_ELEMENT_ID}>
                    {t('Found products')}
                </p>

                {/* Below vl the product count moves here from the sorting bar, so the bar fits one row. */}
                <ProductsCount className="vl:hidden" totalCount={searchProductsData.totalCount} />
            </Webline>

            <FilteredProductsWrapper>
                <DeferredFilterPanel
                    defaultOrderingMode={searchProductsData.defaultOrderingMode}
                    orderingMode={searchProductsData.orderingMode}
                    originalSlug={null}
                    productFilterOptions={searchProductsData.productFilterOptions}
                    slug={searchUrl}
                    totalCount={searchProductsData.totalCount}
                />

                <div
                    className="scroll-mt-fixed-header flex flex-1 flex-col gap-5 focus-visible:outline-hidden"
                    data-tid={TIDs.product_list}
                    id="product-list"
                    ref={paginationScrollTargetRef}
                    tabIndex={-1}
                >
                    <div className="vl:flex-col flex flex-col-reverse">
                        <DeferredFilterSelectedParameters filterOptions={searchProductsData.productFilterOptions} />

                        <DeferredFilterAndSortingBar
                            sorting={searchProductsData.orderingMode}
                            totalCount={searchProductsData.totalCount}
                            customSortOptions={[
                                TypeProductOrderingModeEnum.Relevance,
                                TypeProductOrderingModeEnum.PriceAsc,
                                TypeProductOrderingModeEnum.PriceDesc,
                            ]}
                        />
                    </div>

                    <PaginationProvider paginationScrollTargetRef={paginationScrollTargetRef}>
                        <SearchProductsContent
                            areSearchProductsFetching={areSearchProductsFetching}
                            isLoadingMoreSearchProducts={isLoadingMoreSearchProducts}
                            searchProductsData={searchProductsData}
                        />
                    </PaginationProvider>
                </div>
            </FilteredProductsWrapper>
        </div>
    );
};
