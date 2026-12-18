import { useSyncExternalStore } from 'react';

const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

const subscribe = (onChange: () => void) => {
    const mediaQueryList = window.matchMedia(REDUCED_MOTION_QUERY);
    mediaQueryList.addEventListener('change', onChange);
    return () => mediaQueryList.removeEventListener('change', onChange);
};
const getSnapshot = () => window.matchMedia(REDUCED_MOTION_QUERY).matches;
// Most customers allow motion, so the server renders that state and a reduced-motion client switches after hydration.
const getServerSnapshot = () => false;

/**
 * Follows the system reduced-motion setting, including changes while the page is open.
 */
export const usePrefersReducedMotion = (): boolean => useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
