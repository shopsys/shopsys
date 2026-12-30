import { useSyncExternalStore } from 'react';

const MINUTE_IN_MS = 60000;
const CHECK_INTERVAL_MS = 10000;

const subscribe = (onChange: () => void) => {
    const intervalId = setInterval(onChange, CHECK_INTERVAL_MS);

    return () => clearInterval(intervalId);
};
const getSnapshot = () => Math.floor(Date.now() / MINUTE_IN_MS) * MINUTE_IN_MS;
const getServerSnapshot = () => null;

/**
 * Returns the timestamp of the current minute and keeps it up to date. It is null on the server and during the hydration,
 * because the clock of the visitor may differ from the one of the server.
 */
export const useCurrentMinute = (): number | null => useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
