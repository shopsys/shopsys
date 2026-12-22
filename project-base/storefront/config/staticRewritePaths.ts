import { routes } from './routes';

export type StaticRewritePathKeyType = keyof typeof routes;

type StaticRewritePaths = Readonly<Record<string, string>>;
type LocalizedPathsByDomainId = Readonly<Record<number, string>>;

// The routes typed loosely, so that any requested path and the ID of any configured domain can be looked up in them.
const localizedPathsByStaticRewritePath: Readonly<Record<string, LocalizedPathsByDomainId>> = routes;

const memoizeByDomainId = <Result>(getResult: (domainId: number) => Result) => {
    const resultsByDomainId = new Map<number, Result>();

    return (domainId: number): Result => {
        const memoizedResult = resultsByDomainId.get(domainId);

        if (memoizedResult !== undefined) {
            return memoizedResult;
        }

        const result = getResult(domainId);
        resultsByDomainId.set(domainId, result);

        return result;
    };
};

const buildStaticRewritePaths = (domainId: number): StaticRewritePaths => {
    const staticRewritePaths: Record<string, string> = {};

    for (const [staticRewritePath, localizedPaths] of Object.entries(localizedPathsByStaticRewritePath)) {
        if (domainId in localizedPaths) {
            staticRewritePaths[staticRewritePath] = localizedPaths[domainId];
        }
    }

    return staticRewritePaths;
};

// The paths keep the order of the routes, the middleware relies on it when several routes match a request.
export const getStaticRewritePaths = memoizeByDomainId(buildStaticRewritePaths);

const buildReversedStaticRewritePaths = (domainId: number): ReadonlyMap<string, string> => {
    const reversedStaticRewritePaths = new Map<string, string>();

    for (const [staticRewritePath, localizedPath] of Object.entries(getStaticRewritePaths(domainId))) {
        reversedStaticRewritePaths.set(localizedPath, staticRewritePath);
    }

    return reversedStaticRewritePaths;
};

const getReversedStaticRewritePaths = memoizeByDomainId(buildReversedStaticRewritePaths);

export const getLocalizedStaticPath = (staticRewritePath: string, domainId: number): string | undefined =>
    localizedPathsByStaticRewritePath[staticRewritePath]?.[domainId];

export const getStaticRewritePathByLocalizedPath = (localizedPath: string, domainId: number): string | undefined =>
    getReversedStaticRewritePaths(domainId).get(localizedPath);

export const getStaticRewritePathKeyType = (path: string, domainId: number) => {
    if (getLocalizedStaticPath(path, domainId) === undefined) {
        return null;
    }

    return path as StaticRewritePathKeyType;
};

export const getAllLocalizedStaticPaths = (): string[] => {
    const allLocalizedPaths = Object.values(localizedPathsByStaticRewritePath).flatMap((localizedPaths) =>
        Object.values(localizedPaths),
    );

    return Array.from(new Set(allLocalizedPaths));
};
