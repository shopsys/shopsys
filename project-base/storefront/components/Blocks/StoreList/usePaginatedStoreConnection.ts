import { STORE_LIST_PAGE_SIZE } from 'components/Blocks/StoreList/constants';
import { mergeStoreConnections } from 'components/Blocks/StoreList/mergeStoreConnections';
import { DocumentNode } from 'graphql';
import { TypeListedStoreConnectionFragment } from 'graphql/requests/stores/fragments/ListedStoreConnectionFragment.generated';
import { TypeCoordinates } from 'graphql/types';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CombinedError, RequestPolicy, useClient, useQuery } from 'urql';
import { useDebounce } from 'utils/useDebounce';
import { useUserCoordinates } from 'utils/useUserCoordinates';

type StoreConnectionQueryVariables = {
    searchText?: string | null;
    coordinates?: TypeCoordinates | null;
    first?: number | null;
    after?: string | null;
};

export type StoreListUserLocation = {
    isButtonVisible: boolean;
    isLocating: boolean;
    hasFailed: boolean;
    /** False when a searched text or a clicked map marker decides the order instead */
    isSortedByUserLocation: boolean;
    /** Resolves to false when the browser does not provide the location */
    sortStoresByUserLocation: () => Promise<boolean>;
    /** Returns the stores to their original order */
    turnOffUserLocation: () => void;
};

type UsePaginatedStoreConnectionProps<TData, TAdditionalQueryVariables extends Record<string, unknown>> = {
    queryDocument: DocumentNode;
    additionalQueryVariables?: TAdditionalQueryVariables;
    getStoreConnectionFromData: (data: TData | undefined) => TypeListedStoreConnectionFragment | null | undefined;
    requestPolicy?: RequestPolicy;
    /** Null loads all stores at once */
    pageSize?: number | null;
};

export const usePaginatedStoreConnection = <
    TData,
    TAdditionalQueryVariables extends Record<string, unknown> = Record<string, never>,
>({
    queryDocument,
    additionalQueryVariables,
    getStoreConnectionFromData,
    requestPolicy,
    pageSize = STORE_LIST_PAGE_SIZE,
}: UsePaginatedStoreConnectionProps<TData, TAdditionalQueryVariables>) => {
    type QueryVariables = StoreConnectionQueryVariables & TAdditionalQueryVariables;

    const client = useClient();
    const {
        coordinates: defaultUserCoordinates,
        isGeolocationSupported,
        requestUserCoordinates,
        turnOffLocation,
    } = useUserCoordinates();
    const [searchTextValue, setSearchTextValue] = useState<string>('');
    const latestSearchTextValueRef = useRef(searchTextValue);
    // the coordinates can be overridden locally (e.g. by clicking a map marker), the shared ones are just the default
    const [userCoordinates, setUserCoordinates] = useState<TypeCoordinates | null>(defaultUserCoordinates);
    const [appliedDefaultCoordinates, setAppliedDefaultCoordinates] = useState(defaultUserCoordinates);
    const [userLocationStatus, setUserLocationStatus] = useState<'idle' | 'locating' | 'failed'>('idle');
    const [isLoadingMoreStores, setIsLoadingMoreStores] = useState(false);
    const [loadMoreStoresError, setLoadMoreStoresError] = useState<CombinedError | undefined>();
    const debouncedSearchTextValue = useDebounce(searchTextValue, 700);
    const isSearchTextDebouncing = searchTextValue !== debouncedSearchTextValue;
    const normalizedSearchTextValue = debouncedSearchTextValue.trim();
    const isDistanceFromSearchText = normalizedSearchTextValue !== '';
    const [appliedSearchTextValue, setAppliedSearchTextValue] = useState(normalizedSearchTextValue);

    // Set during the render and not in an effect, so the new coordinates never meet the stores sorted by the old ones.
    // Another list may have changed or turned off the shared coordinates, but a local override has to survive that.
    if (defaultUserCoordinates !== appliedDefaultCoordinates) {
        setAppliedDefaultCoordinates(defaultUserCoordinates);

        if (userCoordinates === null || userCoordinates === appliedDefaultCoordinates) {
            setUserCoordinates(defaultUserCoordinates);
        }
    }

    if (normalizedSearchTextValue !== appliedSearchTextValue) {
        setAppliedSearchTextValue(normalizedSearchTextValue);

        if (isDistanceFromSearchText) {
            // a searched place replaces the one clicked on the map, which must not come back once the search is cleared
            setUserCoordinates(defaultUserCoordinates);
        }
    }

    const queryVariables = useMemo(
        () =>
            ({
                ...additionalQueryVariables,
                searchText: normalizedSearchTextValue || null,
                coordinates: isDistanceFromSearchText ? null : userCoordinates,
                first: pageSize,
                after: null,
            }) as QueryVariables,
        [additionalQueryVariables, isDistanceFromSearchText, normalizedSearchTextValue, pageSize, userCoordinates],
    );
    const queryKey = JSON.stringify(queryVariables);
    const queryKeyRef = useRef(queryKey);
    const [{ data, fetching, stale, error: storeConnectionQueryError }, refetchStoreConnection] = useQuery<
        TData,
        QueryVariables
    >({
        query: queryDocument,
        variables: queryVariables,
        requestPolicy,
    });
    const isStoreConnectionFetching = fetching || stale;
    const [appliedData, setAppliedData] = useState(data);
    const [stores, setStores] = useState<TypeListedStoreConnectionFragment | null>(
        () => getStoreConnectionFromData(data) ?? null,
    );
    const [storesQueryKey, setStoresQueryKey] = useState(queryKey);

    // Set during the render, so the stores are never one render behind the end of the fetching. The data are compared
    // instead of the store connection, because the callback may return a new object on every call.
    if (data !== appliedData) {
        const firstPageOfStores = getStoreConnectionFromData(data);

        setAppliedData(data);

        if (firstPageOfStores) {
            setStores(firstPageOfStores);
            setStoresQueryKey(queryKey);
            setLoadMoreStoresError(undefined);
        }
    }

    useEffect(() => {
        queryKeyRef.current = queryKey;
        setIsLoadingMoreStores(false);
        setLoadMoreStoresError(undefined);
    }, [queryKey]);

    const searchStoresByText = (searchText: string) => {
        latestSearchTextValueRef.current = searchText;
        setSearchTextValue(searchText);

        // the visitor has followed the advice from the failure message, so it can go away
        setUserLocationStatus((currentStatus) => (currentStatus === 'failed' ? 'idle' : currentStatus));
    };

    const sortStoresByUserLocation = async () => {
        setUserLocationStatus('locating');

        const requestedUserCoordinates = (await requestUserCoordinates()) ?? defaultUserCoordinates;
        // a text typed while the browser was locating the visitor is newer than the click, so it stays and decides the order
        const hasSearchTextChanged = latestSearchTextValueRef.current !== searchTextValue;

        if (requestedUserCoordinates === null) {
            setUserLocationStatus(hasSearchTextChanged ? 'idle' : 'failed');

            return false;
        }

        setUserLocationStatus('idle');
        setUserCoordinates(requestedUserCoordinates);

        if (!hasSearchTextChanged) {
            searchStoresByText('');
        }

        return true;
    };

    const loadMoreStores = useCallback(async () => {
        if (stores === null || !stores.pageInfo.hasNextPage || stores.pageInfo.endCursor === null) {
            return;
        }

        if (isStoreConnectionFetching || isLoadingMoreStores || isSearchTextDebouncing) {
            return;
        }

        const requestedQueryKey = queryKey;

        setIsLoadingMoreStores(true);
        setLoadMoreStoresError(undefined);

        try {
            const storesResponse = await client
                .query<TData, QueryVariables>(
                    queryDocument,
                    {
                        ...queryVariables,
                        after: stores.pageInfo.endCursor,
                    },
                    { requestPolicy },
                )
                .toPromise();

            if (queryKeyRef.current !== requestedQueryKey) {
                return;
            }

            if (storesResponse.error) {
                setLoadMoreStoresError(storesResponse.error);

                return;
            }

            const nextStoreConnection = getStoreConnectionFromData(storesResponse.data);

            if (!nextStoreConnection) {
                return;
            }

            setStores((currentStores) =>
                currentStores === null
                    ? nextStoreConnection
                    : mergeStoreConnections(currentStores, nextStoreConnection),
            );
        } finally {
            if (queryKeyRef.current === requestedQueryKey) {
                setIsLoadingMoreStores(false);
            }
        }
    }, [
        client,
        getStoreConnectionFromData,
        isStoreConnectionFetching,
        isLoadingMoreStores,
        isSearchTextDebouncing,
        queryDocument,
        queryKey,
        queryVariables,
        requestPolicy,
        stores,
    ]);

    const retryLoadingStores = () => {
        if (loadMoreStoresError !== undefined) {
            void loadMoreStores();

            return;
        }

        refetchStoreConnection({ requestPolicy: 'network-only' });
    };

    const isSortedByUserLocation =
        defaultUserCoordinates !== null && userCoordinates === defaultUserCoordinates && !isDistanceFromSearchText;

    const userLocation: StoreListUserLocation = {
        isButtonVisible: isGeolocationSupported,
        isLocating: userLocationStatus === 'locating',
        hasFailed: userLocationStatus === 'failed',
        isSortedByUserLocation,
        sortStoresByUserLocation,
        turnOffUserLocation: turnOffLocation,
    };
    // the failed attempt is over once the stores are being loaded again
    const currentQueryError = isStoreConnectionFetching ? undefined : storeConnectionQueryError;
    // the stores of the previous search would look like the result of the failed one
    const areStoresOutdated = currentQueryError !== undefined && storesQueryKey !== queryKey;

    return {
        data,
        appliedSearchTextValue: normalizedSearchTextValue,
        isDistanceFromSearchText,
        isFetchingStores: isStoreConnectionFetching || isSearchTextDebouncing,
        isInitialStoresFetching: isStoreConnectionFetching && stores === null,
        isLoadingMoreStores,
        loadMoreStores,
        retryLoadingStores,
        searchTextValue,
        setSearchTextValue: searchStoresByText,
        setUserCoordinates,
        storeConnectionError: currentQueryError ?? loadMoreStoresError,
        stores: areStoresOutdated ? null : stores,
        userCoordinates,
        userLocation,
    };
};
