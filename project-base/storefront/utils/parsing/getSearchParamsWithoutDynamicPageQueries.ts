import { ParsedUrlQuery } from 'node:querystring';
import { getUrlQueriesWithoutDynamicPageQueries } from './getUrlQueriesWithoutDynamicPageQueries';

export const getSearchParamsWithoutDynamicPageQueries = (query: ParsedUrlQuery): URLSearchParams => {
    const searchParams = new URLSearchParams();

    for (const [key, value] of Object.entries(getUrlQueriesWithoutDynamicPageQueries(query))) {
        if (!value) {
            continue;
        }

        if (Array.isArray(value)) {
            value.forEach((v) => searchParams.append(key, v));
        } else {
            searchParams.set(key, value);
        }
    }

    return searchParams;
};
