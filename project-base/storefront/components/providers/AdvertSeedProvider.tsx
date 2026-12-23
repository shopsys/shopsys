import { createContext, useContext, useState } from 'react';

const AdvertSeedContext = createContext<number | null>(null);

type AdvertSeedProviderProps = {
    /** random number between 0 and 1 generated on the server */
    advertSeed: number;
};

/**
 * Shares the random choice of a single advert between the server and the browser, so that the hydration does not replace
 * the advert rendered by the server with another one
 */
export const AdvertSeedProvider: FC<AdvertSeedProviderProps> = ({ advertSeed, children }) => (
    <AdvertSeedContext.Provider value={advertSeed}>{children}</AdvertSeedContext.Provider>
);

export const useAdvertSeed = (): number => {
    const advertSeedFromServer = useContext(AdvertSeedContext);
    const [fallbackAdvertSeed] = useState(() => Math.random());

    return advertSeedFromServer ?? fallbackAdvertSeed;
};
