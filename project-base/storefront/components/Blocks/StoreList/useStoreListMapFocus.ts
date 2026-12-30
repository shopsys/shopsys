import { useEffect, useState } from 'react';
import { MapPoint } from 'types/map';
import { StoreOrPacketeryPoint } from 'utils/packetery/types';

const COORDINATES_EQUALITY_THRESHOLD = 0.000001;

type UseStoreListMapFocusProps = {
    /** The place the distances of the stores are measured from */
    origin: MapPoint | null;
    nearestStore: StoreOrPacketeryPoint | null;
    /** The stores do not match the origin, e.g. they are still being loaded, so the map stays in its place */
    isOverviewKept: boolean;
};

/**
 * Returns the points the map should show, i.e. the origin with its nearest store. No points mean all stores.
 */
export const useStoreListMapFocus = ({
    origin,
    nearestStore,
    isOverviewKept,
}: UseStoreListMapFocusProps): MapPoint[] => {
    const currentOverviewPoints = getOverviewPoints(origin, nearestStore);
    const [overviewPoints, setOverviewPoints] = useState(currentOverviewPoints);

    useEffect(() => {
        if (isOverviewKept) {
            return;
        }

        setOverviewPoints((settledPoints) =>
            arePointListsEqual(settledPoints, currentOverviewPoints) ? settledPoints : currentOverviewPoints,
        );
    });

    return overviewPoints;
};

export const isStoreAtPoint = (store: StoreOrPacketeryPoint | null, point: MapPoint): boolean => {
    const storePoint = getStorePoint(store);

    return storePoint !== null && arePointsEqual(storePoint, point);
};

const getOverviewPoints = (origin: MapPoint | null, nearestStore: StoreOrPacketeryPoint | null): MapPoint[] => {
    if (origin === null) {
        return [];
    }

    const nearestStorePoint = getStorePoint(nearestStore);

    return nearestStorePoint === null ? [origin] : [origin, nearestStorePoint];
};

export const getStorePoint = (store: Pick<StoreOrPacketeryPoint, 'latitude' | 'longitude'> | null): MapPoint | null => {
    const latitude = parseFloat(store?.latitude ?? '');
    const longitude = parseFloat(store?.longitude ?? '');

    return Number.isFinite(latitude) && Number.isFinite(longitude) ? { latitude, longitude } : null;
};

const arePointsEqual = (firstPoint: MapPoint, secondPoint: MapPoint): boolean =>
    Math.abs(firstPoint.latitude - secondPoint.latitude) < COORDINATES_EQUALITY_THRESHOLD &&
    Math.abs(firstPoint.longitude - secondPoint.longitude) < COORDINATES_EQUALITY_THRESHOLD;

const arePointListsEqual = (firstPoints: MapPoint[], secondPoints: MapPoint[]): boolean =>
    firstPoints.length === secondPoints.length &&
    firstPoints.every((firstPoint, index) => arePointsEqual(firstPoint, secondPoints[index]));
