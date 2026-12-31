import { GoogleMapMarkerIcon } from 'components/Basic/Icon/GoogleMapMarkerIcon';
import { GoogleMapSearchMarkerIcon } from 'components/Basic/Icon/GoogleMapSearchMarkerIcon';
import { Tooltip } from 'components/Basic/Tooltip/Tooltip';
import { AnyProps, PointFeature } from 'supercluster';
import { twJoin } from 'tailwind-merge';
import { MapMarker } from 'types/map';
import useTranslation from 'utils/i18n/useTranslationWrapper';

const ClusterMarker: FC<{ count: number; onClick: () => void }> = ({ count, onClick }) => {
    const { t } = useTranslation();
    const label = t('Zoom to {{ count }} locations', { count });

    return (
        <Tooltip label={label}>
            <button
                aria-label={label}
                className="bg-map-marker-bg-default text-map-marker-icon-default border-background-default font-secondary absolute flex size-10 -translate-1/2 cursor-pointer items-center justify-center rounded-full border-2 text-sm font-bold lining-nums shadow-md transition-transform hover:scale-110"
                type="button"
                onClick={onClick}
            >
                {count}
            </button>
        </Tooltip>
    );
};

const SingleMarker: FC<{ onClick: () => void; isActive: boolean; isDetail?: boolean; title: string }> = ({
    isActive,
    isDetail,
    onClick,
    title,
}) => {
    return (
        <Tooltip label={title}>
            <button
                aria-current={isActive ? 'true' : false}
                aria-label={title}
                className={twJoin('absolute -translate-x-1/2 -translate-y-full', isActive && 'z-above')}
                tabIndex={0}
                type="button"
                onClick={onClick}
            >
                <GoogleMapMarkerIcon
                    isActive={isActive}
                    className={twJoin(
                        'h-11 w-9 origin-bottom overflow-visible drop-shadow-md transition-transform',
                        isActive && 'scale-150',
                        !isActive && !isDetail && 'hover:scale-110',
                        isDetail ? 'cursor-default' : 'cursor-pointer',
                    )}
                />
            </button>
        </Tooltip>
    );
};

type PlaceMarkerProps = {
    lat: number;
    lng: number;
    title: string;
};

export const GoogleMapSearchMarker: FC<PlaceMarkerProps> = ({ title }) => (
    <div className="absolute -translate-x-1/2 -translate-y-full" title={title}>
        <GoogleMapSearchMarkerIcon className="text-price-discounted size-11" />
    </div>
);

export const GoogleMapUserMarker: FC<PlaceMarkerProps> = ({ title }) => (
    <div
        aria-label={title}
        className="bg-background-accent/25 absolute flex size-10 -translate-1/2 items-center justify-center rounded-full"
        role="img"
        title={title}
    >
        <span className="bg-background-accent border-background-default size-5 rounded-full border-3 shadow-md" />
    </div>
);

type GoogleMapMarkerProps = {
    activeMarkerIdentifier: string | null;
    cluster: PointFeature<AnyProps>;
    isDetail?: boolean;
    onMarkerClicked: (marker: MapMarker) => void;
    onClusterClicked: (cluster: any) => void;
};

export const GoogleMapMarker: FC<GoogleMapMarkerProps> = ({
    activeMarkerIdentifier,
    cluster,
    isDetail,
    onMarkerClicked,
    onClusterClicked,
}) => {
    const { cluster: isCluster, marker, markerIdentifier, point_count: pointCount } = cluster.properties;
    const isActive = markerIdentifier === activeMarkerIdentifier;

    if (isCluster) {
        return <ClusterMarker count={pointCount} onClick={() => onClusterClicked(cluster)} />;
    }

    if (!marker) {
        return null;
    }

    return (
        <SingleMarker
            isActive={isActive}
            isDetail={isDetail}
            title={marker.name || 'Location marker'}
            onClick={() => onMarkerClicked(marker)}
        />
    );
};
