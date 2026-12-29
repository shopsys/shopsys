import { GoogleMap } from 'components/Basic/GoogleMap/GoogleMap';
import { Skeleton } from 'components/Basic/Skeleton/Skeleton';
import { StoreListToolbar } from 'components/Blocks/StoreList/StoreListToolbar';
import { StoreSearchList } from 'components/Blocks/StoreList/StoreSearchList';
import { Webline } from 'components/Layout/Webline/Webline';
import { TIDs } from 'cypress/tids';
import { TypeListedStoreConnectionFragment } from 'graphql/requests/stores/fragments/ListedStoreConnectionFragment.generated';
import { TypeCoordinates } from 'graphql/types';
import { useEffect, useMemo, useState } from 'react';
import { useSessionStore } from 'store/useSessionStore';
import { MapMarker } from 'types/map';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { mapConnectionEdges } from 'utils/mappers/connection';
import { isOpenNow } from 'utils/openingHours/openingHoursOfDay';
import { StoreOrPacketeryPoint } from 'utils/packetery/types';
import { twMergeCustom } from 'utils/twMerge';
import type { StoreListUserLocation } from './usePaginatedStoreConnection';
import { isStoreAtPoint, useStoreListMapFocus } from './useStoreListMapFocus';

type StoresWrapperProps = {
    stores: TypeListedStoreConnectionFragment | null;
    isDistanceFromSearchText: boolean;
    isFetchingStores?: boolean;
    isLoadingMoreStores?: boolean;
    variant?: 'page' | 'pickupSelection';
    appliedSearchTextValue: string;
    searchTextValue: string;
    priorityStore?: StoreOrPacketeryPoint | null;
    selectedStoreUuid?: string | null;
    userCoordinates?: TypeCoordinates | null;
    userLocation: StoreListUserLocation;
    scrollableTargetId?: string;
    storeConnectionErrorMessage?: string;
    totalStoresCount?: number;
    isOpenNowFilterActive?: boolean;
    onLoadMoreStoresCallback?: () => void;
    /** The filter is offered only with this callback, it expects all stores to be loaded while it is active */
    onOpenNowFilterChange?: (isOpenNowFilterActive: boolean) => void;
    onSearchTextCallback: (searchText: string) => void;
    onUserCoordinatesCallback?: (coordinates: TypeCoordinates | null) => void;
    onSelectStoreCallback?: (storeUuid: string | null) => void;
};

export const StoresWrapper: FC<StoresWrapperProps> = ({
    stores,
    isDistanceFromSearchText,
    isFetchingStores = false,
    isLoadingMoreStores = false,
    variant = 'page',
    appliedSearchTextValue,
    searchTextValue,
    priorityStore = null,
    selectedStoreUuid,
    userCoordinates,
    userLocation,
    scrollableTargetId,
    storeConnectionErrorMessage,
    totalStoresCount,
    isOpenNowFilterActive = false,
    onLoadMoreStoresCallback,
    onOpenNowFilterChange,
    onSearchTextCallback,
    onUserCoordinatesCallback,
    onSelectStoreCallback,
}) => {
    const isPickupSelectionVariant = variant === 'pickupSelection';
    const defaultUserCoordinates = useSessionStore((s) => s.coordinates);
    const [internalSelectedStoreUuid, setInternalSelectedStoreUuid] = useState<string | null>(null);
    const { t } = useTranslation();
    const isControlledSelection = selectedStoreUuid !== undefined;
    const selectedStore = isControlledSelection ? (selectedStoreUuid ?? null) : internalSelectedStoreUuid;
    const shouldAllowStoreSelection = onSelectStoreCallback !== undefined;

    const loadedStores = useMemo(
        () => (stores === null ? null : mapConnectionEdges<StoreOrPacketeryPoint>(stores.edges || [])),
        [stores],
    );
    const mappedStores = useMemo(
        () =>
            isOpenNowFilterActive
                ? loadedStores?.filter(({ openingHours }) => isOpenNow(openingHours.status))
                : loadedStores,
        [isOpenNowFilterActive, loadedStores],
    );
    const displayedStores = useMemo(() => {
        if (mappedStores === null || mappedStores === undefined || priorityStore === null) {
            return mappedStores;
        }

        return [
            priorityStore,
            ...mappedStores.filter((mappedStore) => mappedStore.identifier !== priorityStore.identifier),
        ];
    }, [mappedStores, priorityStore]);
    const displayedStoreList = displayedStores ?? [];
    const loadedStoresCount = mappedStores?.length ?? 0;
    // the filter must not move the map, so the nearest store may be a closed one
    const nearestStore = loadedStores?.[0] ?? null;
    const nearestListedStore = mappedStores?.[0] ?? null;
    const searchCoordinates = isDistanceFromSearchText ? (stores?.searchCoordinates ?? null) : null;
    const isSortedByClickedStore =
        !isDistanceFromSearchText && !!userCoordinates && userCoordinates !== defaultUserCoordinates;
    const isStoreListSettled = !isFetchingStores && storeConnectionErrorMessage === undefined;
    const focusPoints = useStoreListMapFocus({
        origin: isDistanceFromSearchText ? searchCoordinates : defaultUserCoordinates,
        nearestStore,
        // the visitor already sees the clicked store on the map, so there is no reason to move it
        isOverviewKept: !isStoreListSettled || isSortedByClickedStore,
    });
    const areAllStoresLoaded = stores?.pageInfo.hasNextPage === false;
    const areClosedStoresHiddenOnMap = isOpenNowFilterActive && areAllStoresLoaded;
    const visibleMarkerIdentifiers = useMemo(
        () => (areClosedStoresHiddenOnMap ? mappedStores?.map(({ identifier }) => identifier) : undefined),
        [areClosedStoresHiddenOnMap, mappedStores],
    );
    const isStoreDisplayed = (uuid: string) => displayedStoreList.some((store) => store.identifier === uuid);
    const isOpenedStoreGone =
        isStoreListSettled &&
        stores !== null &&
        internalSelectedStoreUuid !== null &&
        !isStoreDisplayed(internalSelectedStoreUuid);

    // A store left out by a new search is closed, otherwise it would scroll the page to itself once it is listed again
    useEffect(() => {
        if (isOpenedStoreGone) {
            setInternalSelectedStoreUuid(null);
        }
    }, [isOpenedStoreGone]);

    const shouldShowSearchMarker =
        searchCoordinates !== null && nearestStore !== null && !isStoreAtPoint(nearestListedStore, searchCoordinates);
    const searchMapMarker = shouldShowSearchMarker
        ? {
              name: appliedSearchTextValue.trim(),
              latitude: String(searchCoordinates.latitude),
              longitude: String(searchCoordinates.longitude),
          }
        : null;

    const selectStoreHandler = (uuid: string | null) => {
        if (!isControlledSelection) {
            setInternalSelectedStoreUuid(uuid);
        }

        onSelectStoreCallback?.(uuid);
    };

    const clickOnMarkerHandler = (marker: MapMarker | null) => {
        if (marker === null) {
            selectStoreHandler(null);

            return;
        }

        const selectedStoreUuid = marker.identifier ?? null;
        selectStoreHandler(selectedStoreUuid);

        if (
            selectedStoreUuid === null ||
            isStoreDisplayed(selectedStoreUuid) ||
            onUserCoordinatesCallback === undefined
        ) {
            return;
        }

        onUserCoordinatesCallback({
            latitude: parseFloat(marker.latitude),
            longitude: parseFloat(marker.longitude),
        });

        if (searchTextValue !== '') {
            onSearchTextCallback('');
        }
    };

    const shouldShowMap = stores !== null;

    const openStoresCount = isStoreListSettled && areAllStoresLoaded ? loadedStoresCount : null;
    const isSortedByDistance = typeof nearestStore?.distance === 'number';
    const toolbar = onOpenNowFilterChange !== undefined && stores !== null && (
        <StoreListToolbar
            isOpenNowFilterActive={isOpenNowFilterActive}
            isSortedByDistance={isSortedByDistance}
            storesCount={isOpenNowFilterActive ? openStoresCount : (totalStoresCount ?? null)}
            onOpenNowFilterChange={onOpenNowFilterChange}
        />
    );

    const content = (
        <div className={twMergeCustom('flex flex-col', isPickupSelectionVariant ? 'min-h-full' : 'min-h-0')}>
            {!isPickupSelectionVariant && <h1 className="mb-4">{t('Stores')}</h1>}

            <div
                className={twMergeCustom(
                    'vl:grid-cols-2 vl:grid-rows-[auto_auto_1fr] vl:gap-x-5 grid grid-cols-1',
                    !isPickupSelectionVariant && 'min-h-0 flex-1',
                )}
            >
                <StoreSearchList
                    displayedStores={displayedStoreList}
                    isDistanceFromSearchText={isDistanceFromSearchText}
                    isFetchingStores={isFetchingStores}
                    isLoadingMoreStores={isLoadingMoreStores}
                    isOpenNowFilterActive={isOpenNowFilterActive}
                    itemMode={isPickupSelectionVariant ? 'selectOnItemClick' : 'default'}
                    loadedStoresCount={loadedStoresCount}
                    scrollableTargetId={scrollableTargetId}
                    searchTextValue={searchTextValue}
                    selectedStoreUuid={selectedStore}
                    storeConnectionErrorMessage={storeConnectionErrorMessage}
                    stores={stores}
                    toolbar={toolbar}
                    userLocation={userLocation}
                    onLoadMoreStoresCallback={onLoadMoreStoresCallback}
                    onSearchTextCallback={onSearchTextCallback}
                    onSelectStoreCallback={shouldAllowStoreSelection ? selectStoreHandler : undefined}
                    onToggleStoreCallback={selectStoreHandler}
                />
                <div
                    className={twMergeCustom(
                        'vl:col-start-2 vl:row-span-3 vl:row-start-1',
                        // on the stores page the map stands between the search and the list, in the pickup selection under them
                        isPickupSelectionVariant ? 'max-vl:mt-5 row-start-4' : 'max-vl:mt-2.5 row-start-2',
                    )}
                    data-tid={TIDs.stores_map}
                >
                    <div
                        className={twMergeCustom(
                            'vl:sticky flex overflow-hidden rounded-xl',
                            isPickupSelectionVariant
                                ? 'vl:top-0 vl:h-[min(520px,calc(80dvh-180px))] h-72'
                                : 'vl:top-[calc(var(--sticky-navigation-offset,0px)+var(--spacing-5))] vl:aspect-square vl:h-auto h-64',
                        )}
                    >
                        {shouldShowMap ? (
                            <GoogleMap
                                activeMarkerHandler={clickOnMarkerHandler}
                                activeMarkerIdentifier={selectedStore}
                                additionalMarker={searchMapMarker}
                                focusPoints={focusPoints}
                                gestureHandling={isPickupSelectionVariant ? 'cooperative' : undefined}
                                markers={isPickupSelectionVariant ? displayedStoreList : undefined}
                                userCoordinates={defaultUserCoordinates}
                                visibleMarkerIdentifiers={visibleMarkerIdentifiers}
                            />
                        ) : (
                            <Skeleton className="bg-skeleton-less size-full" />
                        )}
                    </div>
                </div>
            </div>
        </div>
    );

    if (isPickupSelectionVariant) {
        return content;
    }

    return <Webline>{content}</Webline>;
};
