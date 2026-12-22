import { getStaticRewritePaths } from 'config/staticRewritePaths';
import { NextRequest, NextResponse } from 'next/server';

export const handleStaticRoutes = (request: NextRequest, domainId: number, origin: string): NextResponse | null => {
    const rewriteTargetUrl = getRewriteTargetPathname(request, getStaticRewritePaths(domainId));

    if (rewriteTargetUrl) {
        const rewriteUrlObject = new URL(`${origin}${rewriteTargetUrl}`);
        addQueryParametersToRewriteUrlObject(rewriteUrlObject, request.nextUrl.search);
        return NextResponse.rewrite(rewriteUrlObject);
    }

    return null;
};

const getRewriteTargetPathname = (
    request: NextRequest,
    staticUrlsAvailableForDomain: Record<string, string>,
): string => {
    let rewriteTargetPathnameArray: string[] = [];

    for (const [staticRewritePathname, staticLocalizedPathname] of Object.entries(staticUrlsAvailableForDomain)) {
        const requestedPathnameSegments = request.nextUrl.pathname.split('/');
        const staticRewritePathnameSegments = staticRewritePathname.split('/');
        const staticLocalizedPathnameSegments = staticLocalizedPathname.split('/');

        let areAllSegmentsIdenticalOrDynamic = true;

        for (let index = 0; index < requestedPathnameSegments.length; index++) {
            const isCurrentPathnameSegmentDynamic = isPathnameSegmentDynamic(staticRewritePathnameSegments[index]);

            areAllSegmentsIdenticalOrDynamic =
                areAllSegmentsIdenticalOrDynamic &&
                (staticLocalizedPathnameSegments[index] === requestedPathnameSegments[index] ||
                    isCurrentPathnameSegmentDynamic);
        }

        if (requestedPathnameSegments.length !== staticLocalizedPathnameSegments.length) {
            areAllSegmentsIdenticalOrDynamic = false;
        }

        if (areAllSegmentsIdenticalOrDynamic) {
            rewriteTargetPathnameArray = staticRewritePathnameSegments.map((segment, index) =>
                isPathnameSegmentDynamic(segment) ? requestedPathnameSegments[index] : segment,
            );
        }
    }

    const rewriteTargetPathname = rewriteTargetPathnameArray.join('/');

    return rewriteTargetPathname;
};

const addQueryParametersToRewriteUrlObject = (rewriteUrlObject: URL, originalUrlQueryParams: string): void => {
    rewriteUrlObject.search = originalUrlQueryParams;
};

const isPathnameSegmentDynamic = (segment?: string): boolean => segment?.charAt(0) === ':';
