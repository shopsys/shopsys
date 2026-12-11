import { DocumentIcon } from 'components/Basic/Icon/DocumentIcon';
import { PageGuard } from 'components/Basic/PageGuard/PageGuard';
import { getEndCursor } from 'components/Blocks/Product/Filter/utils/getEndCursor';
import { SearchInput } from 'components/Forms/TextInput/SearchInput';
import { CustomerLayout } from 'components/Layout/CustomerLayout';
import { MINIMAL_SEARCH_QUERY_LENGTH } from 'components/Layout/Header/AutocompleteSearch/constants';
import { PageHero } from 'components/Layout/PageHero/PageHero';
import { OrderedItemsContent } from 'components/Pages/Customer/OrderedItems/OrderedItemsContent';
import { useOpenCreateComplaintPopupFromUrl } from 'components/Pages/Customer/OrderedItems/useOpenCreateComplaintPopupFromUrl';
import { useDomainConfig } from 'components/providers/DomainConfigProvider';
import { DEFAULT_ORDERED_ITEMS_FILTER, DEFAULT_PAGE_SIZE } from 'config/constants';
import { TypeBreadcrumbFragment } from 'graphql/requests/breadcrumbs/fragments/BreadcrumbFragment.generated';
import { ComplaintResolutionQueryDocument } from 'graphql/requests/complaints/queries/ComplaintResolutionQuery.generated';
import {
    OrderedItemsQueryDocument,
    TypeOrderedItemsQueryVariables,
    useOrderedItemsQuery,
} from 'graphql/requests/complaints/queries/OrderedItemsQuery.generated';
import { useSearchOrderedItemsQuery } from 'graphql/requests/complaints/queries/SearchOrderedItemsQuery.generated';
import { GtmPageType } from 'gtm/enums/GtmPageType';
import { useGtmStaticPageReadyEvent } from 'gtm/factories/useGtmStaticPageReadyEvent';
import { useGtmPageReadyEvent } from 'gtm/utils/pageReadyEvents/useGtmPageReadyEvent';
import { useRouter } from 'next/router';
import { useState } from 'react';
import { useCookiesStore } from 'store/useCookiesStore';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { mapConnectionEdges } from 'utils/mappers/connection';
import { getNumberFromUrlQuery } from 'utils/parsing/getNumberFromUrlQuery';
import { getStringFromUrlQuery } from 'utils/parsing/getStringFromUrlQuery';
import { CREATE_COMPLAINT_ORDER_QUERY_PARAMETER_NAME, PAGE_QUERY_PARAMETER_NAME } from 'utils/queryParamNames';
import { useCurrentPageQuery } from 'utils/queryParams/useCurrentPageQuery';
import { getServerSidePropsWrapper } from 'utils/serverSide/getServerSidePropsWrapper';
import { initServerSideProps } from 'utils/serverSide/initServerSideProps';
import { getInternationalizedStaticUrls } from 'utils/staticUrls/getInternationalizedStaticUrls';
import { useDebounce } from 'utils/useDebounce';

// a link to a complaint of a concrete order item, e.g. from an AI agent, lists only the items of its order
const getOrderedItemsFilter = (orderUuid: string) =>
    orderUuid === '' ? DEFAULT_ORDERED_ITEMS_FILTER : { ...DEFAULT_ORDERED_ITEMS_FILTER, orderUuid };

const NewComplaintPage: FC = () => {
    const { t } = useTranslation();
    const currentPage = useCurrentPageQuery();
    const router = useRouter();
    const orderedItemsFilter = getOrderedItemsFilter(
        getStringFromUrlQuery(router.query[CREATE_COMPLAINT_ORDER_QUERY_PARAMETER_NAME]),
    );
    const { url } = useDomainConfig();
    const [customerComplaintsUrl, customerComplaintsNewUrl] = getInternationalizedStaticUrls(
        ['/customer/complaints', '/customer/new-complaint'],
        url,
    );
    const userIdentifier = useCookiesStore((store) => store.userIdentifier);
    const [searchQueryValue, setSearchQueryValue] = useState('');
    const debouncedSearchQuery = useDebounce(searchQueryValue, 300);
    const isSearchQueryValid = debouncedSearchQuery.length >= MINIMAL_SEARCH_QUERY_LENGTH;

    const breadcrumbs: TypeBreadcrumbFragment[] = [
        { __typename: 'Link', name: t('My complaints'), slug: customerComplaintsUrl },
        { __typename: 'Link', name: t('New complaint'), slug: customerComplaintsNewUrl },
    ];

    const [{ data: orderedItemsData, fetching: orderedItemsFetching, error: orderedItemsError }] = useOrderedItemsQuery(
        {
            variables: {
                first: DEFAULT_PAGE_SIZE,
                after: getEndCursor(currentPage),
                filter: orderedItemsFilter,
            },
        },
    );

    const [{ data: searchOrderedItemsData, fetching: searchOrderedItemsDataFetching }] = useSearchOrderedItemsQuery({
        variables: {
            first: DEFAULT_PAGE_SIZE,
            after: isSearchQueryValid ? null : getEndCursor(currentPage),
            filter: orderedItemsFilter,
            searchInput: {
                parameters: [],
                search: debouncedSearchQuery,
                isAutocomplete: false,
                userIdentifier,
            },
        },
        pause: !isSearchQueryValid,
        requestPolicy: 'network-only',
    });

    const mappedOrderedItems = mapConnectionEdges(
        isSearchQueryValid ? searchOrderedItemsData?.orderItemsSearch.edges : orderedItemsData?.orderItems.edges,
    );

    const orderedItemsTotalCount = isSearchQueryValid
        ? searchOrderedItemsData?.orderItemsSearch.totalCount
        : orderedItemsData?.orderItems.totalCount;

    useOpenCreateComplaintPopupFromUrl(mapConnectionEdges(orderedItemsData?.orderItems.edges));

    const gtmStaticPageReadyEvent = useGtmStaticPageReadyEvent(GtmPageType.other, breadcrumbs);
    useGtmPageReadyEvent(gtmStaticPageReadyEvent);

    return (
        <PageGuard errorRedirectUrl={customerComplaintsUrl} isWithAccess={!orderedItemsError}>
            <CustomerLayout breadcrumbs={breadcrumbs} breadcrumbsType="complaintList" defaultTitle={t('New complaint')}>
                <PageHero
                    icon={DocumentIcon}
                    title={t('New complaint')}
                    description={t(
                        'Have an issue with your purchase? Search for the product below and click the button to create a complaint.',
                    )}
                />

                <SearchInput
                    className="w-full border border-input-border-default"
                    label={t('Search for a product you want to complain about')}
                    shouldShowSpinnerInInput={searchOrderedItemsDataFetching}
                    value={searchQueryValue}
                    ariaLabelForSearchButton={t('Search for a product you want to complain about', {
                        ns: 'accessibility',
                    })}
                    onChange={(e) => setSearchQueryValue(e.currentTarget.value)}
                    onClear={() => setSearchQueryValue('')}
                />

                <OrderedItemsContent
                    areOrderedItemsFetching={orderedItemsFetching || searchOrderedItemsDataFetching}
                    items={mappedOrderedItems}
                    totalCount={orderedItemsTotalCount}
                />
            </CustomerLayout>
        </PageGuard>
    );
};

export const getServerSideProps = getServerSidePropsWrapper(({ redisClient, domainConfig, t }) => async (context) => {
    const page = getNumberFromUrlQuery(context.query[PAGE_QUERY_PARAMETER_NAME], 1);
    const orderedItemsFilter = getOrderedItemsFilter(
        getStringFromUrlQuery(context.query[CREATE_COMPLAINT_ORDER_QUERY_PARAMETER_NAME]),
    );

    return initServerSideProps<TypeOrderedItemsQueryVariables>({
        context,
        currentCustomerUserPrefetchMode: 'full',
        authenticationConfig: {
            authenticationRequired: true,
        },
        prefetchedQueries: [
            {
                query: OrderedItemsQueryDocument,
                variables: {
                    after: getEndCursor(page),
                    first: DEFAULT_PAGE_SIZE,
                    filter: orderedItemsFilter,
                },
            },
            { query: ComplaintResolutionQueryDocument },
        ],
        redisClient,
        domainConfig,
        t,
    });
});

export default NewComplaintPage;
