import { DEFAULT_SORT } from 'config/constants';
import { TypeProductOrderingModeEnum } from 'graphql/types';
import { FilterQueries, UrlQueries } from 'types/urlQueries';
import {
    FILTER_QUERY_PARAMETER_NAME,
    LOAD_MORE_QUERY_PARAMETER_NAME,
    PAGE_QUERY_PARAMETER_NAME,
    SORT_QUERY_PARAMETER_NAME,
} from 'utils/queryParamNames';
import { getFilterInStableOrder } from './getFilterInStableOrder';

export const buildNewQueryAfterFilterChange = (
    currentQuery: UrlQueries,
    newFilter: FilterQueries,
    newSort: TypeProductOrderingModeEnum | undefined,
) => {
    const isWithFilterParams =
        !!newFilter &&
        (!!newFilter.onlyInStock ||
            !!(newFilter.minimalPrice ?? undefined) ||
            !!(newFilter.maximalPrice ?? null) ||
            !!newFilter.brands?.length ||
            !!newFilter.flags?.length ||
            !!newFilter.parameters?.length);

    const newQuery: UrlQueries = {
        ...currentQuery,
        [PAGE_QUERY_PARAMETER_NAME]: undefined,
        [LOAD_MORE_QUERY_PARAMETER_NAME]: undefined,
        [FILTER_QUERY_PARAMETER_NAME]: isWithFilterParams
            ? JSON.stringify(getFilterInStableOrder(newFilter))
            : undefined,
    } as const;

    if (newSort && newSort !== DEFAULT_SORT) {
        newQuery[SORT_QUERY_PARAMETER_NAME] = newSort;
    }

    return newQuery;
};
