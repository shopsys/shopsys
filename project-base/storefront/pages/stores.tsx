import { STORE_LIST_PAGE_SIZE } from 'components/Blocks/StoreList/constants';
import { usePaginatedStoreConnection } from 'components/Blocks/StoreList/usePaginatedStoreConnection';
import { CommonLayout } from 'components/Layout/CommonLayout';
import { TypeBreadcrumbFragment } from 'graphql/requests/breadcrumbs/fragments/BreadcrumbFragment.generated';
import { MapStoresQueryDocument } from 'graphql/requests/stores/queries/MapStoresQuery.generated';
import { StoresQueryDocument, TypeStoresQuery } from 'graphql/requests/stores/queries/StoresQuery.generated';
import { GtmPageType } from 'gtm/enums/GtmPageType';
import { useGtmStaticPageReadyEvent } from 'gtm/factories/useGtmStaticPageReadyEvent';
import { useGtmPageReadyEvent } from 'gtm/utils/pageReadyEvents/useGtmPageReadyEvent';
import dynamic from 'next/dynamic';
import { useCallback, useState } from 'react';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { getServerSidePropsWrapper } from 'utils/serverSide/getServerSidePropsWrapper';
import { initServerSideProps, ServerSidePropsType } from 'utils/serverSide/initServerSideProps';

const StoresWrapper = dynamic(() =>
    import('components/Blocks/StoreList/StoresWrapper').then((mod) => mod.StoresWrapper),
);

const StoresPage: FC<ServerSidePropsType> = () => {
    const { t } = useTranslation();
    const getStoreConnectionFromData = useCallback((data: TypeStoresQuery | undefined) => data?.stores, []);
    const [isOpenNowFilterActive, setIsOpenNowFilterActive] = useState(false);
    const [shouldLoadAllStores, setShouldLoadAllStores] = useState(false);
    const {
        appliedSearchTextValue,
        data: storesData,
        isDistanceFromSearchText,
        isFetchingStores,
        isInitialStoresFetching,
        isLoadingMoreStores,
        loadMoreStores,
        retryLoadingStores,
        searchTextValue,
        setSearchTextValue,
        setUserCoordinates,
        storeConnectionError,
        stores,
        userCoordinates,
        userLocation,
    } = usePaginatedStoreConnection<TypeStoresQuery>({
        queryDocument: StoresQueryDocument,
        requestPolicy: 'cache-and-network',
        getStoreConnectionFromData,
        pageSize: shouldLoadAllStores ? null : STORE_LIST_PAGE_SIZE,
    });
    const breadcrumbs: TypeBreadcrumbFragment[] = [{ __typename: 'Link', name: t('Department stores'), slug: '' }];
    const storeConnectionErrorMessage = t('Stores could not be loaded.');

    const changeOpenNowFilter = (isActive: boolean) => {
        setIsOpenNowFilterActive(isActive);
        // The API does not filter by the opening hours, so all stores are needed to find the open ones. They stay loaded
        // after the filter is turned off, so a store opened in the meantime does not disappear from the list.
        setShouldLoadAllStores(isActive || !storeConnectionError);
    };

    const gtmStaticPageReadyEvent = useGtmStaticPageReadyEvent(GtmPageType.stores, breadcrumbs);
    useGtmPageReadyEvent(gtmStaticPageReadyEvent);

    return (
        <CommonLayout breadcrumbs={breadcrumbs} isFetchingData={isInitialStoresFetching} defaultTitle={t('Stores')}>
            <StoresWrapper
                appliedSearchTextValue={appliedSearchTextValue}
                isDistanceFromSearchText={isDistanceFromSearchText}
                isFetchingStores={isFetchingStores}
                isLoadingMoreStores={isLoadingMoreStores}
                isOpenNowFilterActive={isOpenNowFilterActive}
                searchTextValue={searchTextValue}
                storeConnectionErrorMessage={storeConnectionError ? storeConnectionErrorMessage : undefined}
                stores={stores}
                totalStoresCount={storesData?.stores.totalCount}
                userCoordinates={userCoordinates}
                userLocation={userLocation}
                onLoadMoreStoresCallback={loadMoreStores}
                onRetryCallback={retryLoadingStores}
                onOpenNowFilterChange={changeOpenNowFilter}
                onSearchTextCallback={setSearchTextValue}
                onUserCoordinatesCallback={setUserCoordinates}
            />
        </CommonLayout>
    );
};

export const getServerSideProps = getServerSidePropsWrapper(
    ({ redisClient, domainConfig, t }) =>
        async (context) =>
            initServerSideProps({
                context,
                prefetchedQueries: [
                    {
                        query: StoresQueryDocument,
                        variables: {
                            searchText: null,
                            coordinates: null,
                            first: STORE_LIST_PAGE_SIZE,
                            after: null,
                        },
                    },
                    {
                        query: MapStoresQueryDocument,
                    },
                ],
                redisClient,
                domainConfig,
                t,
            }),
);

export default StoresPage;
