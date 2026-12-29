import { GoogleMap } from 'components/Basic/GoogleMap/GoogleMap';
import { Skeleton } from 'components/Basic/Skeleton/Skeleton';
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
    onLoadMoreStoresCallback?: () => void;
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
    onLoadMoreStoresCallback,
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

    const mappedStores = useMemo(() => (stores === null ? null : mapConnectionEdges(stores.edges || [])), [stores]);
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
    const nearestStore = mappedStores?.[0] ?? null;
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
        searchCoordinates !== null && nearestStore !== null && !isStoreAtPoint(nearestStore, searchCoordinates);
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

    const content = (
        <div className={twMergeCustom('flex flex-col', isPickupSelectionVariant ? 'min-h-full' : 'min-h-0')}>
            {!isPickupSelectionVariant && <h1 className="mb-4">{t('Stores')}</h1>}

            <div
                className={twMergeCustom(
                    'vl:flex-row flex flex-col gap-5',
                    !isPickupSelectionVariant && 'min-h-0 flex-1',
                )}
            >
                <div className={twMergeCustom('vl:basis-1/2', !isPickupSelectionVariant && 'vl:min-h-0')}>
                    <StoreSearchList
                        displayedStores={displayedStoreList}
                        isDistanceFromSearchText={isDistanceFromSearchText}
                        isFetchingStores={isFetchingStores}
                        isLoadingMoreStores={isLoadingMoreStores}
                        itemMode={isPickupSelectionVariant ? 'selectOnItemClick' : 'default'}
                        loadedStoresCount={loadedStoresCount}
                        scrollableTargetId={scrollableTargetId}
                        searchTextValue={searchTextValue}
                        selectedStoreUuid={selectedStore}
                        storeConnectionErrorMessage={storeConnectionErrorMessage}
                        stores={stores}
                        userLocation={userLocation}
                        onLoadMoreStoresCallback={onLoadMoreStoresCallback}
                        onSearchTextCallback={onSearchTextCallback}
                        onSelectStoreCallback={shouldAllowStoreSelection ? selectStoreHandler : undefined}
                        onToggleStoreCallback={selectStoreHandler}
                    />
                </div>
                <div
                    className={twMergeCustom(
                        'vl:basis-1/2',
                        !isPickupSelectionVariant && 'vl:min-h-0',
                        !isPickupSelectionVariant && 'max-vl:order-first',
                    )}
                    data-tid={TIDs.stores_map}
                >
                    <div
                        className={twMergeCustom(
                            'vl:sticky flex overflow-hidden rounded-xl',
                            isPickupSelectionVariant
                                ? 'vl:top-0 vl:h-[min(520px,calc(80dvh-180px))] h-72'
                                : 'vl:top-[calc(var(--sticky-navigation-offset,0px)+var(--spacing-5))] aspect-square',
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
