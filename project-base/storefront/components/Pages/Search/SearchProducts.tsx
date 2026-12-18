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
import { SearchNoResults } from './SearchNoResults';
import { SearchProductsContent } from './SearchProductsContent';
import { useSearchProductsData } from './searchUtils';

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

    // The price range covers all products of the search regardless of the filter, so a zero maximum means that
    // the search itself found nothing and the filter and sorting have nothing to work with.
    const isWithoutAnyProducts =
        !searchProductsData.totalCount && parseFloat(searchProductsData.productFilterOptions.maximalPrice) === 0;

    if (isWithoutAnyProducts) {
        return (
            <Webline>
                <SearchNoResults searchString={searchString ?? ''} />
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
                    className="flex flex-1 scroll-mt-fixed-header flex-col gap-5 focus-visible:outline-hidden"
                    data-tid={TIDs.product_list}
                    id="product-list"
                    ref={paginationScrollTargetRef}
                    tabIndex={-1}
                >
                    <div className="flex vl:flex-col flex-col-reverse">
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
