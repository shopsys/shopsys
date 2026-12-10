import { EmptyState } from 'components/Basic/EmptyState/EmptyState';
import { SearchIcon } from 'components/Basic/Icon/SearchIcon';
import { DeferredLastVisitedProducts } from 'components/Blocks/Product/LastVisitedProducts/DeferredLastVisitedProducts';
import { SkeletonPageSearch } from 'components/Blocks/Skeleton/SkeletonPageSearch';
import { VerticalStack } from 'components/Layout/VerticalStack/VerticalStack';
import { Webline } from 'components/Layout/Webline/Webline';
import { SearchContent } from 'components/Pages/Search/SearchContent';
import { TIDs } from 'cypress/tids';
import { useRouter } from 'next/router';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { isClient } from 'utils/isClient';
import { getStringFromUrlQuery } from 'utils/parsing/getStringFromUrlQuery';
import { useCurrentSearchStringQuery } from 'utils/queryParams/useCurrentSearchStringQuery';
import { SearchProducts } from './SearchProducts';
import { type useSearchQuery } from './searchUtils';

type SearchPageContentProps = {
    searchData: ReturnType<typeof useSearchQuery>['searchData'];
    isSearchPageFetching: boolean;
};

export const SearchPageContent: FC<SearchPageContentProps> = ({ searchData, isSearchPageFetching }) => {
    const { t } = useTranslation();
    const router = useRouter();
    const searchString = useCurrentSearchStringQuery();

    const searchHeading = `${t('Search results for')} "${getStringFromUrlQuery(router.query.q)}"`;

    if ((isSearchPageFetching || !isClient) && searchString) {
        return <SkeletonPageSearch />;
    }

    return (
        <VerticalStack gap="md">
            <Webline>
                <h1 data-tid={TIDs.search_results_heading}>{searchHeading}</h1>
            </Webline>

            {!searchString && (
                <Webline>
                    <EmptyState
                        description={t('Search for products, categories, brands and articles.')}
                        icon={SearchIcon}
                        title={t('Write what you are looking for')}
                    />
                </Webline>
            )}

            {!!searchData && !isSearchPageFetching && searchString && <SearchContent searchResults={searchData} />}

            {!isSearchPageFetching && isClient && searchString && (
                <SearchProducts searchProductsDataFromMainQuery={searchData?.productsSearch} />
            )}

            <DeferredLastVisitedProducts />
        </VerticalStack>
    );
};
