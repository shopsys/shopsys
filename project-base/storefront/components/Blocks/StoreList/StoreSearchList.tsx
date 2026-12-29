import { SkeletonModuleStoreList } from 'components/Blocks/Skeleton/SkeletonModuleStoreList';
import { StoreList } from 'components/Blocks/StoreList/StoreList';
import { StoreListEmpty } from 'components/Blocks/StoreList/StoreListEmpty';
import { StoreListError } from 'components/Blocks/StoreList/StoreListError';
import { StoreListLoader } from 'components/Blocks/StoreList/StoreListLoader';
import { UserLocationButton } from 'components/Blocks/StoreList/UserLocationButton';
import type { StoreListUserLocation } from 'components/Blocks/StoreList/usePaginatedStoreConnection';
import { SearchInput } from 'components/Forms/TextInput/SearchInput';
import { TypeListedStoreConnectionFragment } from 'graphql/requests/stores/fragments/ListedStoreConnectionFragment.generated';
import { type MouseEvent, type ReactNode, useRef, useState } from 'react';
import InfiniteScroll from 'react-infinite-scroll-component';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { StoreOrPacketeryPoint } from 'utils/packetery/types';

type StoreSearchListProps = {
    stores: TypeListedStoreConnectionFragment | null;
    displayedStores: StoreOrPacketeryPoint[];
    loadedStoresCount: number;
    isDistanceFromSearchText: boolean;
    isFetchingStores: boolean;
    isLoadingMoreStores: boolean;
    searchTextValue: string;
    storeConnectionErrorMessage?: string;
    scrollableTargetId?: string;
    itemMode?: 'default' | 'selectOnItemClick';
    selectedStoreUuid?: string | null;
    unknownDeliveryDateExplanation?: string;
    userLocation: StoreListUserLocation;
    toolbar?: ReactNode;
    isOpenNowFilterActive?: boolean;
    onLoadMoreStoresCallback?: () => void;
    onSearchTextCallback: (searchText: string) => void;
    onSelectStoreCallback?: (storeUuid: string | null) => void;
    onToggleStoreCallback?: (storeUuid: string | null) => void;
};

export const StoreSearchList: FC<StoreSearchListProps> = ({
    stores,
    displayedStores,
    loadedStoresCount,
    isDistanceFromSearchText,
    isFetchingStores,
    isLoadingMoreStores,
    searchTextValue,
    storeConnectionErrorMessage,
    scrollableTargetId,
    itemMode,
    selectedStoreUuid = null,
    unknownDeliveryDateExplanation,
    userLocation,
    toolbar,
    isOpenNowFilterActive = false,
    onLoadMoreStoresCallback,
    onSearchTextCallback,
    onSelectStoreCallback,
    onToggleStoreCallback,
}) => {
    const { t } = useTranslation();
    const storeListRef = useRef<HTMLElement>(null);
    const [hasSortedStoresByClick, setHasSortedStoresByClick] = useState(false);
    const shouldShowStores = displayedStores.length > 0;
    const shouldShowStoreListSkeleton =
        isFetchingStores && !shouldShowStores && storeConnectionErrorMessage === undefined;
    const isStoreListEmpty =
        stores !== null && !shouldShowStores && !isFetchingStores && storeConnectionErrorMessage === undefined;
    const shouldLoadMoreStores =
        stores?.pageInfo.hasNextPage === true &&
        !isFetchingStores &&
        !isLoadingMoreStores &&
        onLoadMoreStoresCallback !== undefined;
    const shouldAnnounceNewOrder =
        hasSortedStoresByClick &&
        userLocation.isSortedByUserLocation &&
        !isFetchingStores &&
        storeConnectionErrorMessage === undefined;

    const handleUserLocationClick = async (event: MouseEvent<HTMLButtonElement>) => {
        const userLocationButton = event.currentTarget;
        const areStoresSorted = await userLocation.sortStoresByUserLocation();

        setHasSortedStoresByClick(areStoresSorted);

        if (!areStoresSorted) {
            return;
        }

        // the button disappears with the location, so its focus moves to the list unless the visitor has moved it already
        const { activeElement } = document;
        const hasVisitorMovedFocus = activeElement !== document.body && activeElement !== userLocationButton;

        if (!hasVisitorMovedFocus) {
            storeListRef.current?.focus({ preventScroll: true });
        }
    };

    return (
        // the rows apply in the grid of StoresWrapper, where the map stands between the search and the list on mobile
        <>
            <div className="vl:col-start-1 row-start-1">
                <div className="@container">
                    <div className="flex items-center gap-2.5">
                        <SearchInput
                            ariaLabelForSearchButton={t('Search for a store', { ns: 'accessibility' })}
                            label={t('City or postcode')}
                            shouldShowSpinnerInInput={isFetchingStores}
                            value={searchTextValue}
                            onChange={(e) => onSearchTextCallback(e.currentTarget.value)}
                            onClear={() => onSearchTextCallback('')}
                        />

                        {userLocation.isButtonVisible && (
                            <UserLocationButton
                                isLocating={userLocation.isLocating}
                                onClick={handleUserLocationClick}
                            />
                        )}
                    </div>
                </div>

                <div role="status">
                    {userLocation.hasFailed && userLocation.isButtonVisible && (
                        <p className="text-text-less mt-2 text-sm">
                            {t(
                                'We could not find your location. Allow it in your browser, or enter a city or postcode.',
                            )}
                        </p>
                    )}

                    {shouldAnnounceNewOrder && (
                        <span className="sr-only">
                            {t('Stores are sorted by the distance from your location.', { ns: 'accessibility' })}
                        </span>
                    )}
                </div>

                {toolbar}
            </div>

            <section
                aria-label={t('Stores')}
                className="vl:col-start-1 row-start-3 outline-hidden"
                ref={storeListRef}
                tabIndex={-1}
            >
                {storeConnectionErrorMessage !== undefined && <StoreListError message={storeConnectionErrorMessage} />}

                {shouldShowStoreListSkeleton && <SkeletonModuleStoreList />}

                {isStoreListEmpty && (
                    <StoreListEmpty
                        message={isOpenNowFilterActive ? t('No store is open now') : t('No stores found')}
                        description={
                            isOpenNowFilterActive
                                ? t('Turn off the “Open now” switch to see all stores.')
                                : t('Try changing the city or postcode.')
                        }
                    />
                )}

                {shouldShowStores && (
                    <InfiniteScroll
                        dataLength={loadedStoresCount}
                        hasMore={shouldLoadMoreStores}
                        loader={<StoreListLoader />}
                        next={onLoadMoreStoresCallback ?? (() => undefined)}
                        scrollableTarget={scrollableTargetId}
                        style={{ overflow: 'visible' }}
                    >
                        <StoreList
                            itemMode={itemMode}
                            unknownDeliveryDateExplanation={unknownDeliveryDateExplanation}
                            isDistanceFromSearchText={isDistanceFromSearchText}
                            selectedStoreUuid={selectedStoreUuid}
                            stores={displayedStores}
                            onSelectStoreCallback={onSelectStoreCallback}
                            onToggleStoreCallback={onToggleStoreCallback}
                        />
                    </InfiniteScroll>
                )}

                {isLoadingMoreStores && <StoreListLoader />}
            </section>
        </>
    );
};
