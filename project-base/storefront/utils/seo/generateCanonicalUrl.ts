import { NextRouter } from 'next/router';
import { getUrlWithoutGetParameters } from 'utils/parsing/getUrlWithoutGetParameters';
import { getStringWithoutTrailingSlash } from 'utils/parsing/stringWIthoutSlash';
import {
    FILTER_QUERY_PARAMETER_NAME,
    PAGE_QUERY_PARAMETER_NAME,
    SEARCH_QUERY_PARAMETER_NAME,
    SORT_QUERY_PARAMETER_NAME,
} from 'utils/queryParamNames';
import { getHomepageUrl } from 'utils/seo/getHomepageUrl';

const DEFAULT_CANONICAL_QUERY_PARAMS = [
    PAGE_QUERY_PARAMETER_NAME,
    SEARCH_QUERY_PARAMETER_NAME,
    FILTER_QUERY_PARAMETER_NAME,
    SORT_QUERY_PARAMETER_NAME,
] as const;

export type CanonicalQueryParameters = (typeof DEFAULT_CANONICAL_QUERY_PARAMS)[number][];

export const generateCanonicalUrl = (
    router: NextRouter,
    url: string,
    canonicalQueryParams?: CanonicalQueryParameters,
): string => {
    const newQueryOverwrite: Record<string, string> = {};
    const queries = router.query;

    for (const queryParam in queries) {
        if ((canonicalQueryParams || DEFAULT_CANONICAL_QUERY_PARAMS).includes(queryParam as any)) {
            const queryParamValue = queries[queryParam]?.toString();

            if (queryParamValue) {
                newQueryOverwrite[queryParam] = queryParamValue;
            }
        }
    }

    const path = getUrlWithoutGetParameters(router.asPath);
    const canonicalUrl = path === '/' ? getHomepageUrl(url) : getStringWithoutTrailingSlash(url) + path;

    if (JSON.stringify(newQueryOverwrite) === JSON.stringify(queries)) {
        return canonicalUrl + router.asPath.slice(path.length);
    }

    const queryParams = new URLSearchParams(newQueryOverwrite).toString();

    return queryParams ? `${canonicalUrl}?${queryParams}` : canonicalUrl;
};
