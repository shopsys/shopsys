import { getPublicConfigProperty } from 'envConfig';
import { useDomainConfig } from 'components/providers/DomainConfigProvider';
import GoogleMapReact from 'google-map-react';
import { useMapStoresQuery } from 'graphql/requests/stores/queries/MapStoresQuery.generated';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PointFeature } from 'supercluster';
import { MapMarker, MapMarkerNullable, MapPoint } from 'types/map';
import useSupercluster from 'use-supercluster';
import { animateMapZoom } from 'utils/map/animateMapZoom';
import { mapConnectionEdges } from 'utils/mappers/connection';
import useTranslation from '../../../utils/i18n/useTranslationWrapper';
import { GoogleMapMarker, GoogleMapSearchMarker, GoogleMapUserMarker } from './GoogleMapMarker';

const CLUSTER_RADIUS = 75;
const CLUSTER_MAX_ZOOM = 20;
const CLUSTER_MIN_ZOOM = 0;
// the markers of a cluster would still touch each other at the zoom that splits it
const CLUSTER_EXTRA_ZOOM = 1;
const ONE_POINT_ONLY_ZOOM = 15;
// about 2 km around every focused point, so the map never zooms in up to the street level
const FOCUS_POINT_SURROUNDINGS_IN_DEGREES = 0.02;
// a marker stands above its point and the map controls cover the right side
const MAP_PADDING = { top: 56, right: 72, bottom: 32, left: 32 };
// google.maps.ControlPosition.RIGHT_BOTTOM, the constant is not available before the API is loaded
const ZOOM_CONTROL_OPTIONS = { position: 9 };

type GoogleMapProps = {
    latitude?: string | null;
    longitude?: string | null;
    defaultZoom?: number | null;
    markers?: MapMarkerNullable[];
    activeMarkerIdentifier?: string | null;
    activeMarkerHandler?: (marker: MapMarker | null) => void;
    isDetail?: boolean;
    /** Points the map moves to when they change, all markers are shown without them */
    focusPoints?: MapPoint[];
    userCoordinates?: MapPoint | null;
    additionalMarker?: MapMarkerNullable | null;
    /** Hides the other markers without moving the map */
    visibleMarkerIdentifiers?: string[];
    gestureHandling?: 'auto' | 'cooperative' | 'greedy' | 'none';
};

type MarkerProperties = {
    cluster: boolean;
    marker?: MapMarker;
    markerIdentifier: string;
};

declare const google: any;

const getMarkerIdentifier = (marker: MapMarker) => marker.identifier ?? `${marker.latitude}-${marker.longitude}`;
const parseCoordinate = (coordinate: string | number | null | undefined): number | null => {
    if (coordinate === null || coordinate === undefined) {
        return null;
    }

    const parsedCoordinate = typeof coordinate === 'number' ? coordinate : parseFloat(coordinate);

    return Number.isFinite(parsedCoordinate) ? parsedCoordinate : null;
};

const markerMapper = (marker: MapMarker): PointFeature<MarkerProperties> => ({
    type: 'Feature' as const,
    properties: {
        cluster: false,
        marker,
        markerIdentifier: getMarkerIdentifier(marker),
    },
    geometry: {
        type: 'Point' as const,
        coordinates: [parseCoordinate(marker.longitude) as number, parseCoordinate(marker.latitude) as number],
    },
});

const mapMarkerToPoint = (marker: MapMarker): MapPoint => ({
    latitude: parseCoordinate(marker.latitude) as number,
    longitude: parseCoordinate(marker.longitude) as number,
});

export const GoogleMap: FC<GoogleMapProps> = ({
    latitude,
    longitude,
    defaultZoom,
    markers,
    activeMarkerIdentifier = null,
    activeMarkerHandler,
    isDetail,
    focusPoints,
    userCoordinates = null,
    additionalMarker = null,
    visibleMarkerIdentifiers,
    gestureHandling,
}) => {
    const googleMapApiKey = getPublicConfigProperty('googleMapApiKey');
    const { mapSetting } = useDomainConfig();
    const defaultLatitude = parseCoordinate(latitude) ?? parseCoordinate(mapSetting.latitude) ?? 0;
    const defaultLongitude = parseCoordinate(longitude) ?? parseCoordinate(mapSetting.longitude) ?? 0;
    const [zoom, setZoom] = useState<number>(defaultZoom ?? mapSetting.zoom);
    const [bounds, setBounds] = useState<GeoJSON.BBox>();
    const mapRef = useRef<any>(null);
    const stopZoomAnimationRef = useRef<(() => void) | null>(null);
    const [isGoogleApiLoaded, setIsGoogleApiLoaded] = useState(false);
    const { t } = useTranslation();

    const [{ data: mapStoresData }] = useMapStoresQuery({ pause: markers !== undefined });
    const effectiveMarkers = useMemo(
        () => markers ?? mapConnectionEdges(mapStoresData?.stores.edges),
        [mapStoresData?.stores.edges, markers],
    );
    const validMarkers = useMemo(
        () =>
            (effectiveMarkers?.filter(
                (marker) => parseCoordinate(marker.latitude) !== null && parseCoordinate(marker.longitude) !== null,
            ) ?? []) as MapMarker[],
        [effectiveMarkers],
    );
    const visibleMarkers = useMemo(
        () =>
            visibleMarkerIdentifiers === undefined
                ? validMarkers
                : validMarkers.filter((marker) => visibleMarkerIdentifiers.includes(getMarkerIdentifier(marker))),
        [validMarkers, visibleMarkerIdentifiers],
    );
    const activeMarker =
        visibleMarkers.find((marker) => getMarkerIdentifier(marker) === activeMarkerIdentifier) ?? null;
    const activeMarkerLatitude = parseCoordinate(activeMarker?.latitude);
    const activeMarkerLongitude = parseCoordinate(activeMarker?.longitude);
    const markersClusterConfig: PointFeature<MarkerProperties>[] = useMemo(
        () => visibleMarkers.map(markerMapper),
        [visibleMarkers],
    );
    const pointsToFit = useMemo(
        () => (focusPoints !== undefined && focusPoints.length > 0 ? focusPoints : validMarkers.map(mapMarkerToPoint)),
        [focusPoints, validMarkers],
    );
    const isFocused = pointsToFit === focusPoints;

    const { clusters, supercluster } = useSupercluster({
        points: markersClusterConfig,
        zoom,
        bounds,
        options: { radius: CLUSTER_RADIUS, minZoom: CLUSTER_MIN_ZOOM, maxZoom: CLUSTER_MAX_ZOOM },
    });
    const isActiveMarkerInCluster =
        activeMarker !== null &&
        clusters.every((feature) => feature.properties.markerIdentifier !== activeMarkerIdentifier);
    // the active marker has to stay visible, so it stands next to the cluster that would hide it
    const displayedFeatures = isActiveMarkerInCluster ? [...clusters, markerMapper(activeMarker)] : clusters;
    const additionalMarkerLatitude = parseCoordinate(additionalMarker?.latitude);
    const additionalMarkerLongitude = parseCoordinate(additionalMarker?.longitude);
    const additionalMarkerCoordinates =
        additionalMarkerLatitude !== null && additionalMarkerLongitude !== null
            ? { lat: additionalMarkerLatitude, lng: additionalMarkerLongitude }
            : null;
    const selectMarkerHandler = (marker: MapMarker) => {
        if (!isDetail) {
            const isAlreadyActive = getMarkerIdentifier(marker) === activeMarkerIdentifier;
            activeMarkerHandler?.(isAlreadyActive ? null : marker);
        }
    };

    const stopZoomAnimation = useCallback(() => {
        stopZoomAnimationRef.current?.();
        stopZoomAnimationRef.current = null;
    }, []);

    const showZoomedMarkers = (animatedZoom: number) => setZoom(Math.floor(animatedZoom));

    const handleClusterClick = (cluster: any) => {
        const { cluster_id: clusterId } = cluster.properties;

        if (!supercluster || !clusterId || !mapRef.current) {
            return;
        }

        const [clusterLongitude, clusterLatitude] = cluster.geometry.coordinates;
        const separatedMarkersZoom = supercluster.getClusterExpansionZoom(clusterId) + CLUSTER_EXTRA_ZOOM;

        stopZoomAnimation();
        stopZoomAnimationRef.current = animateMapZoom({
            map: mapRef.current,
            center: { lat: clusterLatitude, lng: clusterLongitude },
            zoom: Math.min(separatedMarkersZoom, CLUSTER_MAX_ZOOM),
            onZoomChange: showZoomedMarkers,
        });
    };

    const rememberLoadedMap = ({ map }: { map: any }) => {
        // the callback runs without a map when the script is blocked, e.g. by an ad blocker
        if (!map) {
            return;
        }

        mapRef.current = map;
        setIsGoogleApiLoaded(true);
    };

    useEffect(() => stopZoomAnimation, [stopZoomAnimation]);

    useEffect(() => {
        if (!isGoogleApiLoaded) {
            return;
        }

        stopZoomAnimation();

        if (latitude !== undefined && latitude !== null && longitude !== undefined && longitude !== null) {
            mapRef.current?.setZoom(defaultZoom ?? mapSetting.zoom);
            mapRef.current?.panTo({
                lat: defaultLatitude,
                lng: defaultLongitude,
            });

            return;
        }

        const isSingleMarkerOnly = !isFocused && pointsToFit.length === 1;

        if (isSingleMarkerOnly) {
            mapRef.current?.setZoom(ONE_POINT_ONLY_ZOOM);
            mapRef.current?.panTo({ lat: pointsToFit[0].latitude, lng: pointsToFit[0].longitude });

            return;
        }

        if (pointsToFit.length === 0) {
            return;
        }

        const newBounds = new google.maps.LatLngBounds();
        const surroundings = isFocused ? FOCUS_POINT_SURROUNDINGS_IN_DEGREES : 0;

        pointsToFit.forEach((point) => {
            newBounds.extend({ lat: point.latitude - surroundings, lng: point.longitude - surroundings });
            newBounds.extend({ lat: point.latitude + surroundings, lng: point.longitude + surroundings });
        });

        mapRef.current?.fitBounds(newBounds, MAP_PADDING);
    }, [
        pointsToFit,
        isFocused,
        isGoogleApiLoaded,
        latitude,
        longitude,
        defaultLatitude,
        defaultLongitude,
        defaultZoom,
        mapSetting.zoom,
        stopZoomAnimation,
    ]);

    // The map keeps its place when a store is opened. It only zooms out as far as needed for a marker out of the view.
    useEffect(() => {
        if (!isGoogleApiLoaded || activeMarkerLatitude === null || activeMarkerLongitude === null) {
            return;
        }

        const activeMarkerPosition = { lat: activeMarkerLatitude, lng: activeMarkerLongitude };
        const visibleBounds = mapRef.current?.getBounds();

        if (visibleBounds && !visibleBounds.contains(activeMarkerPosition)) {
            stopZoomAnimation();
            mapRef.current?.fitBounds(visibleBounds.extend(activeMarkerPosition), MAP_PADDING);
        }
    }, [isGoogleApiLoaded, activeMarkerLatitude, activeMarkerLongitude, stopZoomAnimation]);

    return (
        // the visitor takes over the map by dragging it or by the wheel
        <div className="w-full" onPointerDownCapture={stopZoomAnimation} onWheelCapture={stopZoomAnimation}>
            <GoogleMapReact
                yesIWantToUseGoogleMapApiInternals
                bootstrapURLKeys={{ key: googleMapApiKey || '' }}
                defaultCenter={{ lat: defaultLatitude, lng: defaultLongitude }}
                defaultZoom={defaultZoom ?? mapSetting.zoom}
                options={{
                    disableDoubleClickZoom: true,
                    fullscreenControl: false,
                    gestureHandling,
                    zoomControl: true,
                    zoomControlOptions: ZOOM_CONTROL_OPTIONS,
                }}
                onChange={({ zoom, bounds }) => {
                    if (bounds?.nw === undefined || bounds.se === undefined) {
                        return;
                    }

                    setZoom(zoom);
                    setBounds([bounds.nw.lng, bounds.se.lat, bounds.se.lng, bounds.nw.lat]);
                }}
                onGoogleApiLoaded={rememberLoadedMap}
            >
                {isGoogleApiLoaded && userCoordinates !== null && (
                    <GoogleMapUserMarker
                        lat={userCoordinates.latitude}
                        lng={userCoordinates.longitude}
                        title={t('Your location')}
                    />
                )}

                {displayedFeatures.map((cluster) => {
                    const [longitude, latitude] = cluster.geometry.coordinates;
                    const clusterLatitude = parseCoordinate(latitude);
                    const clusterLongitude = parseCoordinate(longitude);

                    if (clusterLatitude === null || clusterLongitude === null) {
                        return null;
                    }

                    // Coordinates consumed by GoogleMapReact
                    const coordinates = {
                        lat: clusterLatitude,
                        lng: clusterLongitude,
                    };

                    return (
                        <GoogleMapMarker
                            key={cluster.properties.markerIdentifier ?? cluster.id}
                            activeMarkerIdentifier={activeMarkerIdentifier}
                            cluster={cluster}
                            isDetail={isDetail}
                            onClusterClicked={handleClusterClick}
                            onMarkerClicked={selectMarkerHandler}
                            {...coordinates}
                        />
                    );
                })}

                {additionalMarkerCoordinates !== null && (
                    <GoogleMapSearchMarker
                        lat={additionalMarkerCoordinates.lat}
                        lng={additionalMarkerCoordinates.lng}
                        title={additionalMarker?.name || t('Search location marker')}
                    />
                )}
            </GoogleMapReact>
        </div>
    );
};
