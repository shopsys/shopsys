import { Alert } from 'components/Basic/Alert/Alert';
import { InfoIcon } from 'components/Basic/Icon/InfoIcon';
import { SkeletonModuleStoreList } from 'components/Blocks/Skeleton/SkeletonModuleStoreList';
import { StoreList } from 'components/Blocks/StoreList/StoreList';
import { StoreListEmpty } from 'components/Blocks/StoreList/StoreListEmpty';
import { StoreListError } from 'components/Blocks/StoreList/StoreListError';
import { StoreListLoader } from 'components/Blocks/StoreList/StoreListLoader';
import { UserLocationButton } from 'components/Blocks/StoreList/UserLocationButton';
import type { StoreListUserLocation } from 'components/Blocks/StoreList/usePaginatedStoreConnection';
import { SearchInput } from 'components/Forms/TextInput/SearchInput';
import { TypeListedStoreConnectionFragment } from 'graphql/requests/stores/fragments/ListedStoreConnectionFragment.generated';
import { type ReactNode, useRef, useState } from 'react';
import InfiniteScroll from 'react-infinite-scroll-component';
import { twJoin } from 'tailwind-merge';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { StoreOrPacketeryPoint } from 'utils/packetery/types';

type StoreSearchListProps = {
    stores: TypeListedStoreConnectionFragment | null;
    displayedStores: StoreOrPacketeryPoint[];
    loadedStoresCount: number;
    isDistanceFromSearchText: boolean;
    isFetchingStores: boolean;
    isLoadingMoreStores: boolean;
    /** The closed stores are only those of the searched city or postcode */
    isStoreInSearchedPlaceFound?: boolean;
    searchTextValue: string;
    storeConnectionErrorMessage?: string;
    scrollableTargetId?: string;
    itemMode?: 'default' | 'selectOnItemClick';
    selectedStoreUuid?: string | null;
    unknownDeliveryDateExplanation?: string;
    userLocation: StoreListUserLocation;
    /** Only the stores page has it, the lists without it are for a choice of a pickup place */
    toolbar?: ReactNode;
    /** Says when the first of the closed stores opens */
    firstOpeningText?: string | null;
    onLoadMoreStoresCallback?: () => void;
    onRetryCallback?: () => void;
    onTurnOffFilterCallback?: () => void;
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
    isStoreInSearchedPlaceFound = false,
    searchTextValue,
    storeConnectionErrorMessage,
    scrollableTargetId,
    itemMode,
    selectedStoreUuid = null,
    unknownDeliveryDateExplanation,
    userLocation,
    toolbar,
    firstOpeningText,
    onLoadMoreStoresCallback,
    onRetryCallback,
    onTurnOffFilterCallback,
    onSearchTextCallback,
    onSelectStoreCallback,
    onToggleStoreCallback,
}) => {
    const { t } = useTranslation();
    const storeListRef = useRef<HTMLElement>(null);
    const [hasSortedStoresByClick, setHasSortedStoresByClick] = useState(false);
    const isSelectionMode = itemMode === 'selectOnItemClick';
    const searchText = searchTextValue.trim();
    const shouldShowStores = displayedStores.length > 0;
    const hasError = storeConnectionErrorMessage !== undefined;
    const shouldShowStoreListSkeleton = isFetchingStores && !shouldShowStores && !hasError;
    const isStoreListEmpty = stores !== null && !shouldShowStores && !isFetchingStores && !hasError;
    // some stores were found, but the filter has left all of them out
    const isEveryStoreClosed = isStoreListEmpty && !!stores.edges?.length;
    const shouldLoadMoreStores =
        stores?.pageInfo.hasNextPage === true &&
        !isFetchingStores &&
        !isLoadingMoreStores &&
        !hasError &&
        onLoadMoreStoresCallback !== undefined;
    const shouldAnnounceNewOrder =
        hasSortedStoresByClick && userLocation.isSortedByUserLocation && !isFetchingStores && !hasError;

    const toggleUserLocation = async () => {
        if (userLocation.isSortedByUserLocation) {
            setHasSortedStoresByClick(false);
            userLocation.turnOffUserLocation();

            return;
        }

        setHasSortedStoresByClick(await userLocation.sortStoresByUserLocation());
    };

    // the clicked button disappears with its message
    const focusStoreList = () => storeListRef.current?.focus({ preventScroll: true });

    const showAllStores = () => {
        onTurnOffFilterCallback?.();
        onSearchTextCallback('');
        focusStoreList();
    };

    const showClosedStores = () => {
        onTurnOffFilterCallback?.();
        focusStoreList();
    };

    const retry = () => {
        onRetryCallback?.();
        focusStoreList();
    };

    const errorElement = hasError && (
        <StoreListError
            message={storeConnectionErrorMessage}
            onRetryClick={onRetryCallback === undefined ? undefined : retry}
        />
    );

    return (
        // the rows apply in the grid of StoresWrapper, where the map stands between the search and the list on mobile
        <>
            <div className={twJoin('vl:col-start-1 row-start-1', isSelectionMode && 'max-vl:contents')}>
                <div
                    className={twJoin(
                        '@container',
                        isSelectionMode &&
                            'max-vl:bg-background-default max-vl:z-above max-vl:sticky max-vl:top-0 max-vl:pb-1',
                    )}
                >
                    <div className="flex items-center gap-2">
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
                                isPressed={userLocation.isSortedByUserLocation}
                                onClick={toggleUserLocation}
                            />
                        )}
                    </div>
                </div>

                <div role="status">
                    {userLocation.hasFailed && userLocation.isButtonVisible && (
                        <Alert
                            className="mt-2 sm:p-4"
                            icon={InfoIcon}
                            title={t('We could not find your location')}
                            variant="info"
                        >
                            <span>
                                {t(
                                    'Enter a city or postcode. You can also allow the access to your location in the browser settings and try again.',
                                )}
                            </span>
                        </Alert>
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
                {!shouldShowStores && errorElement}

                <div role="status">
                    {shouldShowStoreListSkeleton && !toolbar && (
                        <p className="text-text-less mt-2 py-1 text-sm">{t('Loading stores…')}</p>
                    )}

                    {isStoreListEmpty && !isEveryStoreClosed && searchText === '' && (
                        <StoreListEmpty message={t('No stores found')} />
                    )}

                    {isStoreListEmpty && !isEveryStoreClosed && searchText !== '' && (
                        <StoreListEmpty
                            actionText={t('Show all stores')}
                            description={t('Check the spelling, or try another city or postcode.')}
                            message={t('We found no store for “{{ searchText }}”', { searchText })}
                            onActionClick={showAllStores}
                        />
                    )}

                    {isEveryStoreClosed && (
                        <StoreListEmpty
                            actionText={t('Show closed stores too')}
                            description={firstOpeningText}
                            message={
                                isStoreInSearchedPlaceFound
                                    ? t('No store is open now for “{{ searchText }}”', { searchText })
                                    : t('No store is open now')
                            }
                            onActionClick={showClosedStores}
                        />
                    )}
                </div>

                {shouldShowStoreListSkeleton && <SkeletonModuleStoreList hasPickupDay={!toolbar} />}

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

                {shouldShowStores && errorElement}
            </section>
        </>
    );
};
