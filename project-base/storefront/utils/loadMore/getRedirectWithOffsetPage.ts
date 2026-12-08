import { ParsedUrlQuery } from 'node:querystring';
import { Redirect } from 'next';
import { getSearchParamsWithoutDynamicPageQueries } from 'utils/parsing/getSearchParamsWithoutDynamicPageQueries';
import { LOAD_MORE_QUERY_PARAMETER_NAME, PAGE_QUERY_PARAMETER_NAME } from 'utils/queryParamNames';
import { getOffsetPage } from './getOffsetPage';

export const getRedirectWithOffsetPage = (
    currentPage: number,
    currentLoadMore: number,
    currentSlug: string,
    currentQuery: ParsedUrlQuery,
): { redirect: Redirect } | undefined => {
    const updatedQueries = getOffsetPage(currentPage, currentLoadMore);

    if (!updatedQueries) {
        return undefined;
    }

    const searchParams = getSearchParamsWithoutDynamicPageQueries(currentQuery);

    if (updatedQueries.updatedPage > 1) {
        searchParams.set(PAGE_QUERY_PARAMETER_NAME, updatedQueries.updatedPage.toString());
    } else {
        searchParams.delete(PAGE_QUERY_PARAMETER_NAME);
    }

    if (updatedQueries.updatedLoadMore > 0) {
        searchParams.set(LOAD_MORE_QUERY_PARAMETER_NAME, updatedQueries.updatedLoadMore.toString());
    } else {
        searchParams.delete(LOAD_MORE_QUERY_PARAMETER_NAME);
    }

    return {
        redirect: {
            destination: `${currentSlug}?${searchParams.toString()}`,
            permanent: false,
        },
    };
};
