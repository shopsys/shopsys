import { CommonLayout } from 'components/Layout/CommonLayout';
import { SearchPageContent } from 'components/Pages/Search/SearchPageContent';
import { useSearchQuery } from 'components/Pages/Search/searchUtils';
import { useDomainConfig } from 'components/providers/DomainConfigProvider';
import { TypeBreadcrumbFragment } from 'graphql/requests/breadcrumbs/fragments/BreadcrumbFragment.generated';
import {
    SearchQueryDocument,
    TypeSearchQuery,
    TypeSearchQueryVariables,
} from 'graphql/requests/search/queries/SearchQuery.generated';
import { GtmPageType } from 'gtm/enums/GtmPageType';
import { useGtmStaticPageReadyEvent } from 'gtm/factories/useGtmStaticPageReadyEvent';
import { useGtmPageReadyEvent } from 'gtm/utils/pageReadyEvents/useGtmPageReadyEvent';
import { SkeletonEnum } from 'types/skeletons';
import { createClient } from 'urql/createClient';
import { getBasePathWithLocale } from 'utils/domain/domainUtils';
import { isExpectedPriceFilterError } from 'utils/errors/expectedErrors';
import { getMappedProductFilter } from 'utils/filterOptions/getMappedProductFilter';
import { getRedirectWithValidFilter } from 'utils/filterOptions/getRedirectWithValidFilter';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { isFullPageRequest } from 'utils/isFullPageRequest';
import { getRedirectWithOffsetPage } from 'utils/loadMore/getRedirectWithOffsetPage';
import { getNumberFromUrlQuery } from 'utils/parsing/getNumberFromUrlQuery';
import { getProductListSortFromUrlQuery } from 'utils/parsing/getProductListSortFromUrlQuery';
import { getSlugFromServerSideUrl } from 'utils/parsing/getSlugFromServerSideUrl';
import {
    FILTER_QUERY_PARAMETER_NAME,
    LOAD_MORE_QUERY_PARAMETER_NAME,
    PAGE_QUERY_PARAMETER_NAME,
    SEARCH_QUERY_PARAMETER_NAME,
    SORT_QUERY_PARAMETER_NAME,
} from 'utils/queryParamNames';
import { useCurrentSearchStringQuery } from 'utils/queryParams/useCurrentSearchStringQuery';
import { getSearchQueryVariables } from 'utils/search/getSearchQueryVariables';
import { useResetSessionFilters } from 'utils/seo/useResetOriginalCategorySlug';
import { getServerSidePropsWrapper } from 'utils/serverSide/getServerSidePropsWrapper';
import { buildServerSideProps, prefetchLayoutQueries, ServerSidePropsType } from 'utils/serverSide/initServerSideProps';
import { getInternationalizedStaticUrls } from 'utils/staticUrls/getInternationalizedStaticUrls';
import { v4 as uuidV4 } from 'uuid';

type SearchPageProps = ServerSidePropsType & {
    searchSessionId?: string;
};

const SearchPage: FC<SearchPageProps> = ({ searchSessionId }) => {
    const { t } = useTranslation();
    const { url } = useDomainConfig();
    const currentSearchString = useCurrentSearchStringQuery();
    const { searchData, isSearchPageFetching } = useSearchQuery(currentSearchString, searchSessionId);
    useResetSessionFilters();

    const [searchUrl] = getInternationalizedStaticUrls(['/search'], url);
    const breadcrumbs: TypeBreadcrumbFragment[] = [{ __typename: 'Link', name: t('Search'), slug: searchUrl }];

    const gtmStaticPageReadyEvent = useGtmStaticPageReadyEvent(GtmPageType.search_results, breadcrumbs);
    useGtmPageReadyEvent(gtmStaticPageReadyEvent);

    return (
        <CommonLayout
            breadcrumbs={breadcrumbs}
            defaultMetaRobots="noindex, nofollow"
            isFetchingData={isSearchPageFetching}
            pageTypeOverride={SkeletonEnum.Search}
            defaultTitle={t('Search')}
        >
            <SearchPageContent
                key={currentSearchString}
                isSearchPageFetching={isSearchPageFetching}
                searchData={searchData}
            />
        </CommonLayout>
    );
};

export const getServerSideProps = getServerSidePropsWrapper(
    ({ redisClient, domainConfig, ssrExchange, t, cookiesStoreState }) =>
        async (context) => {
            const page = getNumberFromUrlQuery(context.query[PAGE_QUERY_PARAMETER_NAME], 1);
            const loadMore = getNumberFromUrlQuery(context.query[LOAD_MORE_QUERY_PARAMETER_NAME], 0);
            const urlSlug = getSlugFromServerSideUrl(context.req.url ?? '', context.req.headers);
            const currentPath = getBasePathWithLocale(urlSlug, context);
            const redirect =
                getRedirectWithOffsetPage(page, loadMore, currentPath, context.query) ??
                getRedirectWithValidFilter(currentPath, context.query);

            if (redirect) {
                return redirect;
            }

            const client = createClient({
                domainConfig,
                ssrExchange,
                redisClient,
                context,
                t,
            });

            const search = context.query[SEARCH_QUERY_PARAMETER_NAME];
            const searchSessionId = uuidV4();
            // During client-side navigation the server does not know the session ID of the browser, which would not find
            // the prefetched search and would send it again.
            const shouldPrefetchSearch =
                isFullPageRequest(context.req.headers) && typeof search === 'string' && search !== '';

            const searchVariables = shouldPrefetchSearch
                ? getSearchQueryVariables({
                      search,
                      page,
                      loadMore,
                      filter: getMappedProductFilter(context.query[FILTER_QUERY_PARAMETER_NAME]),
                      orderingMode: getProductListSortFromUrlQuery(context.query[SORT_QUERY_PARAMETER_NAME]),
                      userIdentifier: cookiesStoreState.userIdentifier,
                      sessionId: searchSessionId,
                  })
                : undefined;

            const [searchResponse, layoutResult] = await Promise.all([
                searchVariables &&
                    client
                        .query<TypeSearchQuery, TypeSearchQueryVariables>(SearchQueryDocument, searchVariables)
                        .toPromise(),
                prefetchLayoutQueries({ client, context, domainConfig }),
            ]);

            if (searchVariables && isExpectedPriceFilterError(searchResponse?.error)) {
                const searchParams = new URLSearchParams({ [SEARCH_QUERY_PARAMETER_NAME]: searchVariables.search });

                return {
                    redirect: {
                        destination: `${currentPath}?${searchParams.toString()}`,
                        permanent: false,
                    },
                };
            }

            const isSearchPrefetched = !!searchResponse?.data && !searchResponse.error;

            return buildServerSideProps({
                layoutResult,
                client,
                redisClient,
                ssrExchange,
                context,
                domainConfig,
                pageQueryResults: searchResponse ? [searchResponse] : [],
                // Without the session ID the browser sends the search itself, e.g. to retry a failed one.
                additionalProps: isSearchPrefetched ? { searchSessionId } : {},
            });
        },
);

export default SearchPage;
