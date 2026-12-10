import { CommonLayout } from 'components/Layout/CommonLayout';
import { SearchPageContent } from 'components/Pages/Search/SearchPageContent';
import { useSearchQuery } from 'components/Pages/Search/searchUtils';
import { useDomainConfig } from 'components/providers/DomainConfigProvider';
import { TypeBreadcrumbFragment } from 'graphql/requests/breadcrumbs/fragments/BreadcrumbFragment.generated';
import { GtmPageType } from 'gtm/enums/GtmPageType';
import { useGtmStaticPageReadyEvent } from 'gtm/factories/useGtmStaticPageReadyEvent';
import { useGtmPageReadyEvent } from 'gtm/utils/pageReadyEvents/useGtmPageReadyEvent';
import { SkeletonEnum } from 'types/skeletons';
import { getBasePathWithLocale } from 'utils/domain/domainUtils';
import { getRedirectWithValidFilter } from 'utils/filterOptions/getRedirectWithValidFilter';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { getRedirectWithOffsetPage } from 'utils/loadMore/getRedirectWithOffsetPage';
import { getNumberFromUrlQuery } from 'utils/parsing/getNumberFromUrlQuery';
import { getSlugFromServerSideUrl } from 'utils/parsing/getSlugFromServerSideUrl';
import { LOAD_MORE_QUERY_PARAMETER_NAME, PAGE_QUERY_PARAMETER_NAME } from 'utils/queryParamNames';
import { useCurrentSearchStringQuery } from 'utils/queryParams/useCurrentSearchStringQuery';
import { useResetSessionFilters } from 'utils/seo/useResetOriginalCategorySlug';
import { getServerSidePropsWrapper } from 'utils/serverSide/getServerSidePropsWrapper';
import { initServerSideProps, ServerSidePropsType } from 'utils/serverSide/initServerSideProps';
import { getInternationalizedStaticUrls } from 'utils/staticUrls/getInternationalizedStaticUrls';

const SearchPage: FC<ServerSidePropsType> = () => {
    const { t } = useTranslation();
    const { url } = useDomainConfig();
    const currentSearchString = useCurrentSearchStringQuery();
    const { searchData, isSearchPageFetching } = useSearchQuery(currentSearchString);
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

export const getServerSideProps = getServerSidePropsWrapper(({ redisClient, domainConfig, t }) => async (context) => {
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

    return initServerSideProps({
        context,
        redisClient,
        domainConfig,
        t,
    });
});

export default SearchPage;
