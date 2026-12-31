import { SignpostIcon } from 'components/Basic/Icon/SignpostIcon';
import { StoreIcon } from 'components/Basic/Icon/StoreIcon';
import { Infobox } from 'components/Basic/Infobox/Infobox';
import { Skeleton } from 'components/Basic/Skeleton/Skeleton';
import { CurrentOpeningStatus } from 'components/Blocks/OpeningHours/CurrentOpeningStatus';
import { OpeningHours } from 'components/Blocks/OpeningHours/OpeningHours';
import { StoreContact } from 'components/Blocks/StoreList/StoreContact';
import { StoreInfoRow } from 'components/Blocks/StoreList/StoreInfoRow';
import { getStorePoint } from 'components/Blocks/StoreList/useStoreListMapFocus';
import { VerticalStack } from 'components/Layout/VerticalStack/VerticalStack';
import { Webline } from 'components/Layout/Webline/Webline';
import { TIDs } from 'cypress/tids';
import { TypeStoreDetailFragment } from 'graphql/requests/stores/fragments/StoreDetailFragment.generated';
import dynamic from 'next/dynamic';
import useTranslation from 'utils/i18n/useTranslationWrapper';
import { StoreDetailImages } from './StoreDetailImages';

type StoreDetailContentProps = {
    store: TypeStoreDetailFragment;
};

const GoogleMap = dynamic(
    () => import('components/Basic/GoogleMap/GoogleMap').then((component) => component.GoogleMap),
    {
        ssr: false,
        loading: () => <Skeleton className="bg-skeleton-less size-full" />,
    },
);

export const StoreDetailContent: FC<StoreDetailContentProps> = ({ store }) => {
    const { t } = useTranslation();
    const hasTexts = !!store.directions || !!store.description;
    const hasMap = getStorePoint(store) !== null;

    return (
        <VerticalStack gap="sm">
            <Webline>
                <h1>{store.seo.h1 || store.storeName}</h1>

                <address className="vl:text-md/6 text-text-less mt-1 text-sm not-italic">
                    {store.street}, {store.postcode} {store.city}
                </address>
            </Webline>

            <Webline>
                {/* the columns dissolve on mobile, where the map stands between the opening hours and the texts */}
                <div className="vl:grid vl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] vl:items-start vl:gap-8 flex flex-col gap-7">
                    <div className="vl:flex vl:flex-col vl:gap-4 contents">
                        <div className="flex flex-col gap-4">
                            {!!store.specialMessage && (
                                <div className="-mx-3">
                                    <Infobox message={store.specialMessage} />
                                </div>
                            )}

                            <div className="vl:flex-row vl:flex-wrap vl:items-center vl:gap-x-3 mt-2 -mb-1 flex flex-col gap-1.5">
                                <h2 className="text-xl/6">{t('Opening hours')}</h2>
                                <CurrentOpeningStatus openingHours={store.openingHours} />
                            </div>

                            <OpeningHours openingHours={store.openingHours} />

                            <div className="border-border-less border-t pt-4">
                                <StoreContact hasNavigationButtonOnMobile store={{ ...store, name: store.storeName }} />
                            </div>
                        </div>

                        {hasTexts && (
                            <div className="vl:order-none vl:border-t vl:pt-4 border-border-less order-2 flex flex-col gap-4">
                                {!!store.directions && (
                                    <StoreInfoRow
                                        Icon={SignpostIcon}
                                        text={store.directions}
                                        title={t('How to reach us')}
                                        TitleTag="h2"
                                    />
                                )}

                                {!!store.description && (
                                    <StoreInfoRow
                                        Icon={StoreIcon}
                                        text={store.description}
                                        title={t('Store description')}
                                        TitleTag="h2"
                                    />
                                )}
                            </div>
                        )}
                    </div>

                    <div className="vl:flex vl:flex-col vl:gap-4 contents">
                        {hasMap && (
                            <div
                                className="vl:order-none vl:h-110 order-1 flex h-56 w-full overflow-hidden rounded-xl"
                                data-tid={TIDs.stores_map}
                            >
                                <GoogleMap
                                    isDetail
                                    defaultZoom={15}
                                    latitude={store.latitude}
                                    longitude={store.longitude}
                                    markers={[
                                        {
                                            identifier: store.uuid,
                                            name: store.city,
                                            latitude: store.latitude,
                                            longitude: store.longitude,
                                        },
                                    ]}
                                />
                            </div>
                        )}

                        {store.storeImages.length > 0 && (
                            <StoreDetailImages className="vl:order-none order-3" store={store} />
                        )}
                    </div>
                </div>
            </Webline>
        </VerticalStack>
    );
};
