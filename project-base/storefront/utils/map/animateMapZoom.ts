const DURATION_PER_ZOOM_LEVEL_IN_MS = 300;
const MAX_DURATION_IN_MS = 1000;

type MapPosition = {
    lat: number;
    lng: number;
};

type AnimateMapZoomOptions = {
    map: any;
    center: MapPosition;
    zoom: number;
    /** Called with the zoom of every frame, so the markers can follow the movement */
    onZoomChange: (zoom: number) => void;
};

const easeInOut = (progress: number) => (progress < 0.5 ? 4 * progress ** 3 : 1 - (2 - 2 * progress) ** 3 / 2);

/** Google Maps animates a bigger change of the zoom at a constant speed with a sudden end, this one starts and ends slowly. */
export const animateMapZoom = ({ map, center, zoom, onZoomChange }: AnimateMapZoomOptions): (() => void) => {
    const startZoom: number = map.getZoom();
    const startCenter: MapPosition = map.getCenter().toJSON();
    const zoomDifference = zoom - startZoom;
    const isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (isReducedMotion || zoomDifference <= 0) {
        map.moveCamera({ center, zoom });
        onZoomChange(zoom);

        return () => undefined;
    }

    const duration = Math.min(zoomDifference * DURATION_PER_ZOOM_LEVEL_IN_MS, MAX_DURATION_IN_MS);
    let startTime: number | null = null;
    let animationFrame: number;

    const finish = () => {
        cancelAnimationFrame(animationFrame);
        map.setOptions({ isFractionalZoomEnabled: false });
    };

    const moveMap = (time: number) => {
        startTime ??= time;
        const progress = Math.min((time - startTime) / duration, 1);
        const zoomShift = zoomDifference * easeInOut(progress);
        // the distance on the screen doubles with every zoom level, so the center has to move faster at the beginning
        const centerShift = (1 - 2 ** -zoomShift) / (1 - 2 ** -zoomDifference);

        map.moveCamera({
            center: {
                lat: startCenter.lat + (center.lat - startCenter.lat) * centerShift,
                lng: startCenter.lng + (center.lng - startCenter.lng) * centerShift,
            },
            zoom: startZoom + zoomShift,
        });
        onZoomChange(startZoom + zoomShift);

        if (progress === 1) {
            finish();

            return;
        }

        animationFrame = requestAnimationFrame(moveMap);
    };

    map.setOptions({ isFractionalZoomEnabled: true });
    animationFrame = requestAnimationFrame(moveMap);

    return finish;
};
