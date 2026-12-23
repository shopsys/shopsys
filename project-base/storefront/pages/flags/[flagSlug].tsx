import { getEndCursor } from 'components/Blocks/Product/Filter/utils/getEndCursor';
import { CommonLayout } from 'components/Layout/CommonLayout';
import { FlagDetailContent } from 'components/Pages/FlagDetail/FlagDetailContent';
import { DEFAULT_PAGE_SIZE } from 'config/constants';
import {
    FlagDetailQueryDocument,
    TypeFlagDetailQuery,
    TypeFlagDetailQueryVariables,
    useFlagDetailQuery,
} from 'graphql/requests/flags/queries/FlagDetailQuery.generated';
import {
    FlagProductsQueryDocument,
    TypeFlagProductsQuery,
    TypeFlagProductsQueryVariables,
} from 'graphql/requests/products/queries/FlagProductsQuery.generated';
import { useGtmFriendlyPageReadyEvent } from 'gtm/factories/useGtmFriendlyPageReadyEvent';
import { useGtmPageReadyEvent } from 'gtm/utils/pageReadyEvents/useGtmPageReadyEvent';
import { NextPage } from 'next';
import { useRouter } from 'next/router';
import { createClient } from 'urql/createClient';
import { getBasePathWithLocale } from 'utils/domain/domainUtils';
import { handleServerSideErrorResponseForFriendlyUrls } from 'utils/errors/handleServerSideErrorResponseForFriendlyUrls';
import { throwOnInternalServerError } from 'utils/errors/internalServerError';
import { getMappedProductFilter } from 'utils/filterOptions/getMappedProductFilter';
import { getRedirectWithValidFilter } from 'utils/filterOptions/getRedirectWithValidFilter';
import { getRedirectWithOffsetPage } from 'utils/loadMore/getRedirectWithOffsetPage';
import { getNumberFromUrlQuery } from 'utils/parsing/getNumberFromUrlQuery';
import { getProductListSortFromUrlQuery } from 'utils/parsing/getProductListSortFromUrlQuery';
import { getSlugFromServerSideUrl } from 'utils/parsing/getSlugFromServerSideUrl';
import { getSlugFromUrl } from 'utils/parsing/getSlugFromUrl';
import {
    FILTER_QUERY_PARAMETER_NAME,
    LOAD_MORE_QUERY_PARAMETER_NAME,
    PAGE_QUERY_PARAMETER_NAME,
    SORT_QUERY_PARAMETER_NAME,
} from 'utils/queryParamNames';
import { useCurrentFilterQuery } from 'utils/queryParams/useCurrentFilterQuery';
import { useCurrentSortQuery } from 'utils/queryParams/useCurrentSortQuery';
import { useResetSessionFilters } from 'utils/seo/useResetOriginalCategorySlug';
import { getServerSidePropsWrapper } from 'utils/serverSide/getServerSidePropsWrapper';
import { buildServerSideProps, prefetchLayoutQueries } from 'utils/serverSide/initServerSideProps';

const FlagDetailPage: NextPage = () => {
    const router = useRouter();
    const currentFilter = useCurrentFilterQuery();
    const currentSort = useCurrentSortQuery();
    const orderingMode = getProductListSortFromUrlQuery(router.query[SORT_QUERY_PARAMETER_NAME]);
    const filter = getMappedProductFilter(router.query[FILTER_QUERY_PARAMETER_NAME]);
    useResetSessionFilters();

    const [{ data: flagDetailData, fetching: isFlagFetching, error: flagDetailError }] = useFlagDetailQuery({
        variables: {
            urlSlug: getSlugFromUrl(router.asPath),
            orderingMode,
            filter,
        },
    });
    throwOnInternalServerError(flagDetailError);

    const pageReadyEvent = useGtmFriendlyPageReadyEvent(flagDetailData?.flag);
    useGtmPageReadyEvent(pageReadyEvent, isFlagFetching);

    return (
        <CommonLayout
            breadcrumbs={flagDetailData?.flag?.breadcrumb}
            breadcrumbsType="category"
            defaultMetaRobots={currentFilter || currentSort ? 'noindex, follow' : undefined}
            hreflangLinks={flagDetailData?.flag?.hreflangLinks}
            isFetchingData={!filter && isFlagFetching && !flagDetailData}
            paginationTotalCount={flagDetailData?.flag?.products.totalCount}
            seo={flagDetailData?.flag?.seo}
            defaultTitle={flagDetailData?.flag?.name}
        >
            {!!flagDetailData?.flag && <FlagDetailContent flag={flagDetailData.flag} />}
        </CommonLayout>
    );
};

export const getServerSideProps = getServerSidePropsWrapper(
    ({ redisClient, domainConfig, ssrExchange, t }) =>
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
                t,
                ssrExchange,
                domainConfig,
                redisClient,
                context,
            });

            const orderingMode = getProductListSortFromUrlQuery(context.query[SORT_QUERY_PARAMETER_NAME]);
            const filter = getMappedProductFilter(context.query[FILTER_QUERY_PARAMETER_NAME]);

            const flagDetailResponsePromise = client
                .query<TypeFlagDetailQuery, TypeFlagDetailQueryVariables>(FlagDetailQueryDocument, {
                    urlSlug,
                    filter,
                    orderingMode,
                })
                .toPromise();

            const flagProductsResponsePromise = client
                .query<TypeFlagProductsQuery, TypeFlagProductsQueryVariables>(FlagProductsQueryDocument, {
                    endCursor: getEndCursor(page),
                    orderingMode,
                    filter,
                    urlSlug,
                    pageSize: DEFAULT_PAGE_SIZE * (loadMore + 1),
                })
                .toPromise();

            const [flagDetailResponse, flagProductsResponse, layoutResult] = await Promise.all([
                flagDetailResponsePromise,
                flagProductsResponsePromise,
                prefetchLayoutQueries({ client, context, domainConfig }),
            ]);

            const serverSideFlagDetailErrorResponse = handleServerSideErrorResponseForFriendlyUrls(
                flagDetailResponse.error,
                flagDetailResponse.data?.flag,
                context,
                domainConfig.url,
                urlSlug,
            );

            if (serverSideFlagDetailErrorResponse) {
                return serverSideFlagDetailErrorResponse;
            }

            const serverSideFlagProductsErrorResponse = handleServerSideErrorResponseForFriendlyUrls(
                flagProductsResponse.error,
                flagProductsResponse.data?.products,
                context,
                domainConfig.url,
                urlSlug,
            );

            if (serverSideFlagProductsErrorResponse) {
                return serverSideFlagProductsErrorResponse;
            }

            return buildServerSideProps({
                layoutResult,
                client,
                redisClient,
                ssrExchange,
                context,
                domainConfig,
                pageQueryResults: [flagDetailResponse, flagProductsResponse],
            });
        },
);

export default FlagDetailPage;
