import { EmptyState } from 'components/Basic/EmptyState/EmptyState';
import { EmptyStateHelpNote } from 'components/Basic/EmptyState/EmptyStateHelpNote';
import { SearchIcon } from 'components/Basic/Icon/SearchIcon';
import { PageSearch } from 'components/Blocks/PageSearch/PageSearch';
import { DeferredLastVisitedProducts } from 'components/Blocks/Product/LastVisitedProducts/DeferredLastVisitedProducts';
import { SkeletonPageSearch } from 'components/Blocks/Skeleton/SkeletonPageSearch';
import { VerticalStack } from 'components/Layout/VerticalStack/VerticalStack';
import { Webline } from 'components/Layout/Webline/Webline';
import { SearchContent } from 'components/Pages/Search/SearchContent';
import { TIDs } from 'cypress/tids';
import { TypeSearchQuery } from 'graphql/requests/search/queries/SearchQuery.generated';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { isClient } from 'utils/isClient';
import { mapConnectionEdges } from 'utils/mappers/connection';
import { useCurrentSearchStringQuery } from 'utils/queryParams/useCurrentSearchStringQuery';
import { SearchProducts } from './SearchProducts';
import { isSearchWithoutAnyProducts, type useSearchQuery } from './searchUtils';

type SearchPageContentProps = {
    searchData: ReturnType<typeof useSearchQuery>['searchData'];
    isSearchPageFetching: boolean;
};

const hasSearchFoundAnything = (searchData: TypeSearchQuery) =>
    !isSearchWithoutAnyProducts(searchData.productsSearch) ||
    !!searchData.articlesSearch.length ||
    !!searchData.brandSearch.length ||
    !!mapConnectionEdges(searchData.categoriesSearch.edges)?.length;

export const SearchPageContent: FC<SearchPageContentProps> = ({ searchData, isSearchPageFetching }) => {
    const { t } = useTranslation();
    const searchString = useCurrentSearchStringQuery();

    if ((isSearchPageFetching || !isClient) && searchString) {
        return <SkeletonPageSearch />;
    }

    const isWithoutQuery = !searchString;
    const isWithoutResults = !!searchString && !!searchData && !hasSearchFoundAnything(searchData);
    const searchField = <PageSearch inputId="search-page-search" />;

    return (
        <VerticalStack gap="md">
            {isWithoutQuery && (
                <Webline>
                    <EmptyState
                        description={t('Search for products, categories, brands and articles.')}
                        icon={SearchIcon}
                        size="page"
                        title={t('Search')}
                    >
                        {searchField}
                    </EmptyState>
                </Webline>
            )}

            {isWithoutResults && (
                <Webline>
                    <EmptyState
                        description={t('Check the spelling, use fewer words or try a more general term.')}
                        icon={SearchIcon}
                        size="page"
                        tid={TIDs.search_no_results}
                        title={t('No results for "{{searchString}}"', { searchString })}
                    >
                        {searchField}

                        <EmptyStateHelpNote />
                    </EmptyState>
                </Webline>
            )}

            {!isWithoutQuery && !isWithoutResults && (
                <>
                    <Webline>
                        <h1 data-tid={TIDs.search_results_heading}>
                            {t('Search results for "{{searchString}}"', { searchString })}
                        </h1>
                    </Webline>

                    {!!searchData && !isSearchPageFetching && <SearchContent searchResults={searchData} />}

                    {!isSearchPageFetching && isClient && (
                        <SearchProducts searchProductsDataFromMainQuery={searchData?.productsSearch} />
                    )}
                </>
            )}

            <DeferredLastVisitedProducts />
        </VerticalStack>
    );
};
