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
import { useMediaMin } from 'utils/ui/useMediaMin';
import { isStoreInSearchedPlace } from './isStoreInSearchedPlace';
import { useFirstOpeningText } from './useFirstOpeningText';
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
    onRetryCallback?: () => void;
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
    onRetryCallback,
    onOpenNowFilterChange,
    onSearchTextCallback,
    onUserCoordinatesCallback,
    onSelectStoreCallback,
}) => {
    const isPickupSelectionVariant = variant === 'pickupSelection';
    const defaultUserCoordinates = useSessionStore((s) => s.coordinates);
    const [internalSelectedStoreUuid, setInternalSelectedStoreUuid] = useState<string | null>(null);
    const { t } = useTranslation();
    const isDesktop = useMediaMin('vl');
    const isMapVisible = !isPickupSelectionVariant || isDesktop === true;
    const isControlledSelection = selectedStoreUuid !== undefined;
    const selectedStore = isControlledSelection ? (selectedStoreUuid ?? null) : internalSelectedStoreUuid;
    const shouldAllowStoreSelection = onSelectStoreCallback !== undefined;

    const loadedStores = useMemo(
        () => (stores === null ? null : mapConnectionEdges<StoreOrPacketeryPoint>(stores.edges || [])),
        [stores],
    );
    // the API returns all stores sorted by the distance from the searched place, not only those standing there
    const storesOfSearchedPlace = useMemo(
        () => loadedStores?.filter((store) => isStoreInSearchedPlace(store, appliedSearchTextValue)) ?? [],
        [appliedSearchTextValue, loadedStores],
    );
    const isStoreInSearchedPlaceFound = storesOfSearchedPlace.length > 0;
    // an open store in another city would look like an answer to the search for a city, where the store is closed
    const filterableStores = isStoreInSearchedPlaceFound ? storesOfSearchedPlace : loadedStores;
    const mappedStores = useMemo(
        () =>
            isOpenNowFilterActive
                ? filterableStores?.filter(({ openingHours }) => isOpenNow(openingHours.status))
                : loadedStores,
        [filterableStores, isOpenNowFilterActive, loadedStores],
    );
    const displayedStores = useMemo(() => {
        if (mappedStores === null || mappedStores === undefined || priorityStore === null) {
            return mappedStores;
        }

        const isPriorityStore = ({ identifier }: StoreOrPacketeryPoint) => identifier === priorityStore.identifier;
        // the store of the last order has no distance, date of the pickup or link to its detail, unlike the loaded one
        const loadedPriorityStore = mappedStores.find(isPriorityStore);

        return [loadedPriorityStore ?? priorityStore, ...mappedStores.filter((store) => !isPriorityStore(store))];
    }, [mappedStores, priorityStore]);
    const displayedStoreList = displayedStores ?? [];
    const loadedStoresCount = mappedStores?.length ?? 0;
    // the filter must not move the map, so the nearest store may be a closed one
    const nearestStore = loadedStores?.[0] ?? null;
    const nearestListedStore = mappedStores?.[0] ?? null;
    const searchCoordinates = isDistanceFromSearchText ? (stores?.searchCoordinates ?? null) : null;
    const isSortedByClickedStore =
        !isDistanceFromSearchText && !!userCoordinates && userCoordinates !== defaultUserCoordinates;
    const hasError = storeConnectionErrorMessage !== undefined;
    const isStoreListSettled = !isFetchingStores && !hasError;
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

    const shouldShowMap = stores !== null || hasError;

    // a searched text may leave out the store that opens first, unless the message is about the searched place
    const areClosedStoresKnown =
        isOpenNowFilterActive && areAllStoresLoaded && (appliedSearchTextValue === '' || isStoreInSearchedPlaceFound);
    const firstOpeningText = useFirstOpeningText(areClosedStoresKnown && filterableStores ? filterableStores : []);
    const isStoreListLoading = isFetchingStores && displayedStoreList.length === 0;
    const allStoresCount = isStoreListLoading ? null : (totalStoresCount ?? null);
    const displayedOpenStoresCount = isStoreListSettled && areAllStoresLoaded ? loadedStoresCount : null;
    const isSortedByDistance = typeof nearestStore?.distance === 'number';
    const isToolbarVisible =
        onOpenNowFilterChange !== undefined &&
        // the filter may be the reason of the error, so it has to stay within reach
        (!hasError || isOpenNowFilterActive || displayedStoreList.length > 0);
    const toolbar = isToolbarVisible && (
        <StoreListToolbar
            isLoadingStores={isFetchingStores}
            isOpenNowFilterActive={isOpenNowFilterActive}
            isSortedByDistance={isSortedByDistance}
            storesCount={isOpenNowFilterActive ? displayedOpenStoresCount : allStoresCount}
            onOpenNowFilterChange={onOpenNowFilterChange}
        />
    );

    const turnOffOpenNowFilter = () => {
        // every change of the filter makes the page load all stores
        if (isOpenNowFilterActive) {
            onOpenNowFilterChange?.(false);
        }
    };

    const content = (
        <div className={twMergeCustom('flex flex-col', isPickupSelectionVariant ? 'min-h-full' : 'min-h-0')}>
            {!isPickupSelectionVariant && <h1 className="mb-4">{t('Stores')}</h1>}

            <div
                className={twMergeCustom(
                    'vl:grid-rows-[auto_auto_1fr] grid grid-cols-1',
                    isPickupSelectionVariant
                        ? // the search could not stick to the top of the popup from a row of the grid
                          'vl:grid-cols-2 vl:gap-x-5 max-vl:block'
                        : 'vl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] vl:gap-x-8 min-h-0 flex-1',
                )}
            >
                <StoreSearchList
                    displayedStores={displayedStoreList}
                    firstOpeningText={firstOpeningText}
                    isDistanceFromSearchText={isDistanceFromSearchText}
                    isFetchingStores={isFetchingStores}
                    isLoadingMoreStores={isLoadingMoreStores}
                    isStoreInSearchedPlaceFound={isStoreInSearchedPlaceFound}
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
                    onRetryCallback={onRetryCallback}
                    onSearchTextCallback={onSearchTextCallback}
                    onSelectStoreCallback={shouldAllowStoreSelection ? selectStoreHandler : undefined}
                    onToggleStoreCallback={selectStoreHandler}
                    onTurnOffFilterCallback={turnOffOpenNowFilter}
                />
                {isMapVisible && (
                    <div
                        className="vl:col-start-2 vl:row-span-3 vl:row-start-1 max-vl:mt-2 row-start-2"
                        data-tid={TIDs.stores_map}
                    >
                        <div
                            className={twMergeCustom(
                                'vl:sticky flex h-56 overflow-hidden rounded-xl',
                                isPickupSelectionVariant
                                    ? 'vl:top-0 vl:h-[min(520px,calc(80dvh-180px))]'
                                    : 'vl:top-[calc(var(--sticky-navigation-offset,0px)+var(--spacing-5))] vl:h-[min(660px,calc(100dvh-var(--fixed-header-height,0px)-2*var(--spacing-5)))]',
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
                )}
            </div>
        </div>
    );

    if (isPickupSelectionVariant) {
        return content;
    }

    return <Webline>{content}</Webline>;
};
