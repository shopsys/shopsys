import { getEndCursor } from 'components/Blocks/Product/Filter/utils/getEndCursor';
import { DeferredLastVisitedProducts } from 'components/Blocks/Product/LastVisitedProducts/DeferredLastVisitedProducts';
import { CommonLayout } from 'components/Layout/CommonLayout';
import { CustomerLayout } from 'components/Layout/CustomerLayout';
import { VerticalStack } from 'components/Layout/VerticalStack/VerticalStack';
import { Webline } from 'components/Layout/Webline/Webline';
import { Wishlist } from 'components/Pages/Wishlist/Wishlist';
import { useDomainConfig } from 'components/providers/DomainConfigProvider';
import { DEFAULT_PAGE_SIZE } from 'config/constants';
import {
    ProductListSummaryQueryDocument,
    TypeProductListSummaryQuery,
    TypeProductListSummaryQueryVariables,
} from 'graphql/requests/productLists/queries/ProductListSummaryQuery.generated';
import {
    TypeWishlistPageQuery,
    TypeWishlistPageQueryVariables,
    WishlistPageQueryDocument,
} from 'graphql/requests/productLists/queries/WishlistPageQuery.generated';
import { TypeProductListTypeEnum } from 'graphql/types';
import { GtmPageType } from 'gtm/enums/GtmPageType';
import { useGtmStaticPageReadyEvent } from 'gtm/factories/useGtmStaticPageReadyEvent';
import { useGtmPageReadyEvent } from 'gtm/utils/pageReadyEvents/useGtmPageReadyEvent';
import { NextPage } from 'next';
import { OperationResult } from 'urql';
import { createClient } from 'urql/createClient';
import { isUserLoggedInSSR } from 'utils/auth/isUserLoggedInSSR';
import { useIsUserLoggedIn } from 'utils/auth/useIsUserLoggedIn';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { getRedirectWithOffsetPage } from 'utils/loadMore/getRedirectWithOffsetPage';
import { getWishlistPageRange } from 'utils/productLists/wishlist/getWishlistPageRange';
import { LOAD_MORE_QUERY_PARAMETER_NAME, PAGE_QUERY_PARAMETER_NAME } from 'utils/queryParamNames';
import { getServerSidePropsWrapper } from 'utils/serverSide/getServerSidePropsWrapper';
import { buildServerSideProps, prefetchLayoutQueries, ServerSidePropsType } from 'utils/serverSide/initServerSideProps';
import { getInternationalizedStaticUrls } from 'utils/staticUrls/getInternationalizedStaticUrls';
import { useCustomerBreadcrumbs } from 'utils/user/useCustomerBreadcrumbs';

const WishlistPage: NextPage<ServerSidePropsType> = () => {
    const { t } = useTranslation();
    const currentDomainConfig = useDomainConfig();
    const isUserLoggedIn = useIsUserLoggedIn();
    const [wishlistUrl] = getInternationalizedStaticUrls(['/wishlist'], currentDomainConfig.url);
    // A logged-in user reaches the wishlist from the account menu, so the breadcrumbs lead through the account
    const breadcrumbs = useCustomerBreadcrumbs([{ __typename: 'Link', name: t('Wishlist'), slug: wishlistUrl }]);

    useGtmPageReadyEvent(useGtmStaticPageReadyEvent(GtmPageType.wishlist, breadcrumbs));

    if (isUserLoggedIn) {
        return (
            <CustomerLayout breadcrumbs={breadcrumbs} defaultTitle={t('Wishlist')}>
                <Wishlist isInCustomerAccount />
            </CustomerLayout>
        );
    }

    return (
        <CommonLayout breadcrumbs={breadcrumbs} defaultMetaRobots="noindex" defaultTitle={t('Wishlist')}>
            <VerticalStack gap="md">
                <Webline>
                    <Wishlist />
                </Webline>

                <DeferredLastVisitedProducts />
            </VerticalStack>
        </CommonLayout>
    );
};

export const getServerSideProps = getServerSidePropsWrapper(
    ({ redisClient, domainConfig, ssrExchange, t }) =>
        async (context) => {
            const requestedRange = getWishlistPageRange(
                Number(context.query[PAGE_QUERY_PARAMETER_NAME] || 1),
                Number(context.query[LOAD_MORE_QUERY_PARAMETER_NAME] || 0),
            );
            const [wishlistUrl] = getInternationalizedStaticUrls(['/wishlist'], domainConfig.url);
            const redirect = getRedirectWithOffsetPage(
                requestedRange.page,
                requestedRange.loadMore,
                wishlistUrl,
                context.query,
            );
            if (redirect) return redirect;

            const client = createClient({ t, ssrExchange, domainConfig, redisClient, context });
            // The full customer user data lets a logged-in user get the account layout already from the server
            const layoutResult = await prefetchLayoutQueries({
                client,
                context,
                domainConfig,
                currentCustomerUserPrefetchMode: 'full',
            });
            const pageQueryResults: OperationResult[] = [];
            if (isUserLoggedInSSR(client)) {
                const summaryResult = await client
                    .query<TypeProductListSummaryQuery, TypeProductListSummaryQueryVariables>(
                        ProductListSummaryQueryDocument,
                        {
                            input: { type: TypeProductListTypeEnum.Wishlist, uuid: null },
                        },
                    )
                    .toPromise();
                pageQueryResults.push(summaryResult);
                const summary = summaryResult.data?.productList;
                if (!summaryResult.error && summary && summary.products.totalCount > 0) {
                    const range = getWishlistPageRange(requestedRange.page, 0, summary.products.totalCount);
                    pageQueryResults.push(
                        await client
                            .query<TypeWishlistPageQuery, TypeWishlistPageQueryVariables>(WishlistPageQueryDocument, {
                                input: { type: TypeProductListTypeEnum.Wishlist, uuid: summary.uuid },
                                endCursor: getEndCursor(range.page),
                                pageSize: DEFAULT_PAGE_SIZE,
                            })
                            .toPromise(),
                    );
                }
            }

            return buildServerSideProps({
                layoutResult,
                pageQueryResults,
                client,
                redisClient,
                ssrExchange,
                context,
                domainConfig,
            });
        },
);

export default WishlistPage;
