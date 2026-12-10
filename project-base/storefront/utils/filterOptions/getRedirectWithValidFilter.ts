import { ParsedUrlQuery } from 'node:querystring';
import { Redirect } from 'next';
import { getSearchParamsWithoutDynamicPageQueries } from 'utils/parsing/getSearchParamsWithoutDynamicPageQueries';
import { FILTER_QUERY_PARAMETER_NAME } from 'utils/queryParamNames';
import { getFilterWithValidValues } from './getFilterWithValidValues';

const parseFilter = (filterUrlQuery: string): unknown => {
    try {
        return JSON.parse(filterUrlQuery);
    } catch {
        return undefined;
    }
};

export const getRedirectWithValidFilter = (
    currentSlug: string,
    currentQuery: ParsedUrlQuery,
): { redirect: Redirect } | undefined => {
    const filterUrlQuery = currentQuery[FILTER_QUERY_PARAMETER_NAME];

    if (!filterUrlQuery) {
        return undefined;
    }

    const filter = Array.isArray(filterUrlQuery) ? undefined : parseFilter(filterUrlQuery);
    const validFilter = getFilterWithValidValues(filter);

    const isFilterValid = validFilter !== null && validFilter === filter;

    if (isFilterValid) {
        return undefined;
    }

    const searchParams = getSearchParamsWithoutDynamicPageQueries(currentQuery);

    if (validFilter) {
        searchParams.set(FILTER_QUERY_PARAMETER_NAME, JSON.stringify(validFilter));
    } else {
        searchParams.delete(FILTER_QUERY_PARAMETER_NAME);
    }

    const search = searchParams.toString();

    return {
        redirect: {
            destination: search ? `${currentSlug}?${search}` : currentSlug,
            permanent: false,
        },
    };
};
